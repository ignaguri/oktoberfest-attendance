-- Biergarten Rush shows a best per mode and garden, so an account keeps them all.
-- Group boards still show a player's best garden, from v_game_bests.

ALTER TABLE public.game_scores
  DROP CONSTRAINT game_scores_pkey,
  ADD PRIMARY KEY (user_id, board, garden);

-- One statement, so two runs saved at once can't lower the best.
CREATE OR REPLACE FUNCTION public.submit_game_score(p_board text, p_garden text, p_points integer)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  INSERT INTO public.game_scores (user_id, board, garden, points)
  VALUES ((SELECT auth.uid()), p_board, p_garden, p_points)
  ON CONFLICT (user_id, board, garden) DO UPDATE
    SET points = excluded.points,
        achieved_at = excluded.achieved_at
    WHERE excluded.points > game_scores.points;
$$;

-- Garden ids are free text, so a new garden needs no migration. The game has
-- five; this keeps anyone from filling the table with made-up ones.
CREATE FUNCTION public.limit_game_gardens()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  c_max_gardens constant integer := 20;
  v_others integer;
BEGIN
  -- One at a time per person, or two new gardens at once would both fit.
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text, 0));

  SELECT count(*) INTO v_others
  FROM public.game_scores s
  WHERE s.user_id = NEW.user_id AND s.board = NEW.board AND s.garden <> NEW.garden;

  IF v_others >= c_max_gardens THEN
    RAISE EXCEPTION 'Too many gardens' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.limit_game_gardens() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER limit_game_gardens
  BEFORE INSERT OR UPDATE OF user_id, board, garden ON public.game_scores
  FOR EACH ROW EXECUTE FUNCTION public.limit_game_gardens();
