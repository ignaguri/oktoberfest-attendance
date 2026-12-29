-- Connects the Biergarten Rush apps to an account.
--
-- The game keeps a random secret and opens ProstCounter with its hash, the
-- challenge. A yes there makes a short code for that challenge, and only the
-- secret and the code together give the game its key. The key reads and saves
-- game scores and nothing else.
--
-- The game has no session, so it comes in as anon: every function for it checks
-- the secret or the key itself. Only hashes of both are stored.
--
-- Goes in before the API that reads it. Saving by key only works once
-- game_scores_per_garden is in too.

CREATE TABLE public.game_connect_codes (
  challenge text PRIMARY KEY CHECK (challenge ~ '^[0-9a-f]{64}$'),
  code text NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  device text NOT NULL CHECK (device IN ('iphone', 'android', 'mac')),
  wrong_tries integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL
);

CREATE INDEX game_connect_codes_user_id_idx ON public.game_connect_codes (user_id);

CREATE TABLE public.game_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  key_hash text NOT NULL UNIQUE,
  device text NOT NULL CHECK (device IN ('iphone', 'android', 'mac')),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX game_connections_user_id_idx ON public.game_connections (user_id);

-- Codes have no policy: only the functions below touch them.
ALTER TABLE public.game_connect_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players see their connected games" ON public.game_connections
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Players remove their connected games" ON public.game_connections
  FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

REVOKE ALL ON TABLE public.game_connect_codes FROM anon, authenticated;
REVOKE ALL ON TABLE public.game_connections FROM anon, authenticated;
-- Not key_hash
GRANT SELECT (id, user_id, device, created_at, last_used_at)
  ON TABLE public.game_connections TO authenticated;
GRANT DELETE ON TABLE public.game_connections TO authenticated;
GRANT ALL ON TABLE public.game_connect_codes, public.game_connections TO service_role;

CREATE FUNCTION public.game_secret_hash(p_secret text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT encode(extensions.digest(p_secret, 'sha256'), 'hex');
$$;

-- The code for a challenge, or null when it's used up: someone else said yes to
-- it first, or there were too many wrong codes.
CREATE FUNCTION public.create_game_connect_code(p_challenge text, p_device text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  -- The game's own room code letters, 32 of them: no 0, O, 1 or I
  c_letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  c_length constant integer := 5;
  c_max_wrong_tries constant integer := 5;
  v_user_id uuid := auth.uid();
  v_random bytea := extensions.gen_random_bytes(c_length);
  v_code text := '';
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not signed in' USING ERRCODE = '42501';
  END IF;

  FOR i IN 0 .. c_length - 1 LOOP
    v_code := v_code || substr(c_letters, (get_byte(v_random, i) & 31) + 1, 1);
  END LOOP;

  DELETE FROM public.game_connect_codes WHERE expires_at < now();

  -- wrong_tries stays: asking again must not buy more guesses
  INSERT INTO public.game_connect_codes AS c (challenge, code, user_id, device, expires_at)
  VALUES (p_challenge, v_code, v_user_id, p_device, now() + interval '10 minutes')
  ON CONFLICT (challenge) DO UPDATE
    SET code = excluded.code,
        expires_at = excluded.expires_at
    WHERE c.user_id = excluded.user_id AND c.wrong_tries < c_max_wrong_tries
  RETURNING c.code INTO v_code;

  RETURN v_code;
END;
$$;

-- status: ok, wrong (code) or gone (expired, used, or too many wrong codes).
CREATE FUNCTION public.connect_game(p_secret text, p_code text)
RETURNS TABLE (status text, game_key text, user_id uuid, username text, scores jsonb)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  c_max_wrong_tries constant integer := 5;
  v_row public.game_connect_codes;
  v_key text;
BEGIN
  SELECT c.* INTO v_row
  FROM public.game_connect_codes c
  WHERE c.challenge = public.game_secret_hash(p_secret)
  FOR UPDATE;

  IF NOT FOUND OR v_row.expires_at < now() OR v_row.wrong_tries >= c_max_wrong_tries THEN
    RETURN QUERY SELECT 'gone'::text, NULL::text, NULL::uuid, NULL::text, NULL::jsonb;
    RETURN;
  END IF;

  IF v_row.code IS DISTINCT FROM p_code THEN
    -- Returned, not raised: an exception would undo the count
    UPDATE public.game_connect_codes c
    SET wrong_tries = c.wrong_tries + 1
    WHERE c.challenge = v_row.challenge;
    RETURN QUERY SELECT 'wrong'::text, NULL::text, NULL::uuid, NULL::text, NULL::jsonb;
    RETURN;
  END IF;

  DELETE FROM public.game_connect_codes c WHERE c.challenge = v_row.challenge;

  v_key := encode(extensions.gen_random_bytes(32), 'hex');
  INSERT INTO public.game_connections (user_id, key_hash, device)
  VALUES (v_row.user_id, public.game_secret_hash(v_key), v_row.device);

  -- With the scores: if reading them fails, the code isn't used up either
  RETURN QUERY
    SELECT 'ok'::text, v_key, a.user_id, a.username, a.scores
    FROM public.get_game_scores_by_key(v_key) a;
END;
$$;

-- No row for an unknown key.
CREATE FUNCTION public.get_game_scores_by_key(p_key text)
RETURNS TABLE (user_id uuid, username text, scores jsonb)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH used AS (
    UPDATE public.game_connections c
    SET last_used_at = now()
    WHERE c.key_hash = public.game_secret_hash(p_key)
    RETURNING c.user_id
  )
  SELECT
    p.id,
    p.username,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object('board', s.board, 'garden', s.garden, 'points', s.points)
          ORDER BY s.board, s.garden
        )
        FROM public.game_scores s
        WHERE s.user_id = p.id
      ),
      '[]'::jsonb
    )
  FROM used
  JOIN public.profiles p ON p.id = used.user_id;
$$;

-- False for an unknown key.
CREATE FUNCTION public.submit_game_score_by_key(
  p_key text,
  p_board text,
  p_garden text,
  p_points integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT c.user_id INTO v_user_id
  FROM public.game_connections c
  WHERE c.key_hash = public.game_secret_hash(p_key);

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  INSERT INTO public.game_scores AS s (user_id, board, garden, points)
  VALUES (v_user_id, p_board, p_garden, p_points)
  ON CONFLICT (user_id, board, garden) DO UPDATE
    SET points = excluded.points,
        achieved_at = excluded.achieved_at
    WHERE excluded.points > s.points;

  RETURN true;
END;
$$;

CREATE FUNCTION public.disconnect_game(p_key text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  DELETE FROM public.game_connections c
  WHERE c.key_hash = public.game_secret_hash(p_key);
$$;

REVOKE ALL ON FUNCTION public.game_secret_hash(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_game_connect_code(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.connect_game(text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_game_scores_by_key(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_game_score_by_key(text, text, text, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.disconnect_game(text) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_game_connect_code(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.connect_game(text, text) TO anon;
GRANT EXECUTE ON FUNCTION public.get_game_scores_by_key(text) TO anon;
GRANT EXECUTE ON FUNCTION public.submit_game_score_by_key(text, text, text, integer) TO anon;
GRANT EXECUTE ON FUNCTION public.disconnect_game(text) TO anon;
