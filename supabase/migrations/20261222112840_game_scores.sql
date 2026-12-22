-- Beer-Garden Rush: each person's best score per board. Kept apart from drink
-- stats, the leaderboard and achievements on purpose.

CREATE TABLE public.game_scores (
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  board text NOT NULL CHECK (board IN ('schicht', 'endlos', 'woche')),
  -- Any well-formed id, so a new garden in the game needs no migration.
  garden text NOT NULL CHECK (garden ~ '^[a-z]{1,32}$'),
  -- Euro cents
  points integer NOT NULL CHECK (points BETWEEN 1 AND 100000000),
  achieved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, board)
);

ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;

-- Scores belong to the person, so a shared group in any festival counts.
CREATE POLICY "Players and their group mates read game scores" ON public.game_scores
  FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR EXISTS (
      SELECT 1
      FROM public.v_user_shared_group_members AS v
      WHERE v.owner_id = game_scores.user_id
        AND v.viewer_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Players add their game scores" ON public.game_scores
  FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Players update their game scores" ON public.game_scores
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- Default privileges grant anon and authenticated everything; keep only what
-- the policies need.
REVOKE ALL ON TABLE public.game_scores FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.game_scores TO authenticated;
GRANT ALL ON TABLE public.game_scores TO service_role;

-- One statement, so two runs saved at once can't lower the best.
CREATE FUNCTION public.submit_game_score(p_board text, p_garden text, p_points integer)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  INSERT INTO public.game_scores (user_id, board, garden, points)
  VALUES ((SELECT auth.uid()), p_board, p_garden, p_points)
  ON CONFLICT (user_id, board) DO UPDATE
    SET garden = excluded.garden,
        points = excluded.points,
        achieved_at = excluded.achieved_at
    WHERE excluded.points > game_scores.points;
$$;

REVOKE ALL ON FUNCTION public.submit_game_score(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_game_score(text, text, integer) TO authenticated;
