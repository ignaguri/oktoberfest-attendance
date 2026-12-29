-- Each player's best garden per board. Picked here and not in the API, so rows
-- for other gardens can't use up the row limit of a group board's query.
-- Goes in before the API that reads it, and before game_scores holds more than
-- one garden per board (game_scores_per_garden).
CREATE VIEW public.v_game_bests
WITH (security_invoker = true)
AS
SELECT DISTINCT ON (user_id, board) user_id, board, garden, points, achieved_at
FROM public.game_scores
ORDER BY user_id, board, points DESC, achieved_at;

REVOKE ALL ON TABLE public.v_game_bests FROM anon, authenticated;
GRANT SELECT ON TABLE public.v_game_bests TO authenticated, service_role;
