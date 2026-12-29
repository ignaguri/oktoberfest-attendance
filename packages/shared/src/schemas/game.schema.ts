import { z } from "zod";

/** Biergarten Rush boards. Must match the check on game_scores.board. */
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

/** The Biergarten Rush apps that can connect. Must match the check on game_connections.device. */
export const GAME_DEVICES = ["iphone", "android", "mac"] as const;
export const GameDeviceSchema = z.enum(GAME_DEVICES);
export type GameDevice = z.infer<typeof GameDeviceSchema>;

const HEX_256_BITS = /^[0-9a-f]{64}$/;

/**
 * POST /api/v1/game/connect-codes
 */
export const CreateGameConnectCodeSchema = z.object({
  /** SHA-256 of the secret the game keeps */
  challenge: z.string().regex(HEX_256_BITS),
  device: GameDeviceSchema,
});
export type CreateGameConnectCodeInput = z.infer<typeof CreateGameConnectCodeSchema>;

export const CreateGameConnectCodeResponseSchema = z.object({
  code: z.string(),
  /** Opens the game, which finishes connecting with the code in it */
  returnUrl: z.url(),
});
export type CreateGameConnectCodeResponse = z.infer<typeof CreateGameConnectCodeResponseSchema>;

/**
 * GET /api/v1/game/connections
 */
export const GameConnectionSchema = z.object({
  id: z.uuid(),
  device: GameDeviceSchema,
  createdAt: z.string(),
  lastUsedAt: z.string(),
});
export type GameConnection = z.infer<typeof GameConnectionSchema>;

export const GameConnectionsResponseSchema = z.object({
  connections: z.array(GameConnectionSchema),
});
export type GameConnectionsResponse = z.infer<typeof GameConnectionsResponseSchema>;

export const GameConnectionIdParamSchema = z.object({ id: z.uuid() });

/**
 * /api/game-app/*: what the game itself calls, with its key instead of a session
 */
export const ConnectGameSchema = z.object({
  secret: z.string().regex(HEX_256_BITS),
  code: z.string().min(1).max(16),
});

/** More than the game has boards and gardens */
const MAX_SCORES_AT_ONCE = 20;

export const SubmitGameScoresSchema = z.object({
  scores: z.array(SubmitGameScoreSchema).min(1).max(MAX_SCORES_AT_ONCE),
});
