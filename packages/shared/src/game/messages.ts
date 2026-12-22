import { z } from "zod";

import { type GameBests, SubmitGameScoreSchema } from "../schemas/game.schema";

export const GAME_ORIGIN = "https://beer-garden-rush.vercel.app";
export const GAME_URL = `${GAME_ORIGIN}/`;

/** Marks our messages among everything else posted to the page. */
const GAME_MESSAGE_ENVELOPE = { source: "beer-garden-rush", v: 1 } as const;

const EnvelopeSchema = z.object({
  source: z.literal(GAME_MESSAGE_ENVELOPE.source),
  v: z.literal(GAME_MESSAGE_ENVELOPE.v),
});

const GameMessageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready") }),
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

/** The answer to "ready": who is playing and the bests we have for them. */
export function buildContextMessage(playerId: string, bests: GameBests): string {
  return JSON.stringify({
    ...GAME_MESSAGE_ENVELOPE,
    type: "context",
    player: { id: playerId },
    bests,
  });
}
