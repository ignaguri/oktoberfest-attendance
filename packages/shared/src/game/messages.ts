import { z } from "zod";

import { type GameBests, SubmitGameScoreSchema } from "../schemas/game.schema";

export const GAME_ORIGIN = "https://biergarten-rush.vercel.app";
export const GAME_URL = `${GAME_ORIGIN}/`;

/** Marks our messages among everything else posted to the page. Games from before the rename use the old name. */
const GameSourceSchema = z.enum(["biergarten-rush", "beer-garden-rush"]);
export type GameSource = z.infer<typeof GameSourceSchema>;

const MESSAGE_VERSION = 1;

const EnvelopeSchema = z.object({
  source: GameSourceSchema,
  v: z.literal(MESSAGE_VERSION),
});

const GameMessageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready"), source: GameSourceSchema }),
  SubmitGameScoreSchema.extend({ type: z.literal("score") }),
]);
export type GameMessage = z.infer<typeof GameMessageSchema>;

/** The game's message, or null for anything that isn't a valid one. */
export function parseGameMessage(data: unknown): GameMessage | null {
  if (typeof data !== "string") {
    return null;
  }
  let json: unknown;
  try {
    json = JSON.parse(data);
  } catch {
    return null;
  }
  if (!EnvelopeSchema.safeParse(json).success) {
    return null;
  }
  return GameMessageSchema.safeParse(json).data ?? null;
}

/** The answer to "ready", under the name the game used: who is playing and the bests we have for them. */
export function buildContextMessage(
  source: GameSource,
  playerId: string,
  bests: GameBests,
): string {
  return JSON.stringify({
    source,
    v: MESSAGE_VERSION,
    type: "context",
    player: { id: playerId },
    bests,
  });
}
