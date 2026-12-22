import { z } from "zod";

/** Beer-Garden Rush boards. Must match the check on game_scores.board. */
export const GAME_BOARDS = ["schicht", "endlos", "woche"] as const;
export const GameBoardSchema = z.enum(GAME_BOARDS);
export type GameBoard = z.infer<typeof GameBoardSchema>;

/** €1,000,000 in cents. Must match the check on game_scores.points. */
export const MAX_GAME_POINTS = 100_000_000;

export const GameBestSchema = z.object({
  /** Any well-formed id: the game can add gardens without an app release. */
  garden: z.string().regex(/^[a-z]{1,32}$/),
  /** Whole euro cents */
  points: z.number().int().min(1).max(MAX_GAME_POINTS),
});
export type GameBest = z.infer<typeof GameBestSchema>;

export const GameBestsSchema = z.partialRecord(GameBoardSchema, GameBestSchema);
export type GameBests = z.infer<typeof GameBestsSchema>;

/**
 * GET /api/v1/game/context
 */
export const GameContextResponseSchema = z.object({
  /** Lets the page ignore an answer cached for another account. */
  playerId: z.uuid(),
  bests: GameBestsSchema,
});
export type GameContextResponse = z.infer<typeof GameContextResponseSchema>;

/**
 * POST /api/v1/game/scores
 */
export const SubmitGameScoreSchema = GameBestSchema.extend({ board: GameBoardSchema });
export type SubmitGameScoreInput = z.infer<typeof SubmitGameScoreSchema>;

export const SubmitGameScoreResponseSchema = z.object({
  success: z.boolean(),
});
export type SubmitGameScoreResponse = z.infer<typeof SubmitGameScoreResponseSchema>;

export const GameLeaderboardEntrySchema = GameBestSchema.extend({
  userId: z.uuid(),
  username: z.string().nullable(),
  fullName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  position: z.number().int(),
});
export type GameLeaderboardEntry = z.infer<typeof GameLeaderboardEntrySchema>;

/**
 * GET /api/v1/groups/:id/game-leaderboard
 */
export const GroupGameLeaderboardResponseSchema = z.object({
  boards: z.record(GameBoardSchema, z.array(GameLeaderboardEntrySchema)),
});
export type GroupGameLeaderboardResponse = z.infer<typeof GroupGameLeaderboardResponseSchema>;
