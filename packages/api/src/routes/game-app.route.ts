import { ConnectGameSchema, SubmitGameScoresSchema } from "@prostcounter/shared";
import { ErrorCodes } from "@prostcounter/shared/errors";
import { type Context, Hono } from "hono";
import type { z } from "zod";

import { ApiError, ForbiddenError, UnauthorizedError, ValidationError } from "../middleware/error";
import { SupabaseGameAppRepository } from "../repositories/supabase";
import { createAnonClient } from "../utils/anon-client";

/**
 * What the Biergarten Rush apps call. They have no session, only a key for
 * game scores, so this sits outside /v1: nothing here counts as an active day.
 */
const app = new Hono();

app.use("*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
});

function gameAppRepository(): SupabaseGameAppRepository {
  return new SupabaseGameAppRepository(createAnonClient());
}

function gameKey(c: Context): string {
  const key = /^Bearer (\S+)$/.exec(c.req.header("Authorization") ?? "")?.[1];
  if (!key) {
    throw new UnauthorizedError("Missing game key");
  }
  return key;
}

async function readBody<T>(c: Context, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await c.req.json().catch(() => null));
  if (!result.success) {
    // No details: the body holds a secret, so nothing about it is logged or sent back
    throw new ValidationError("Invalid request");
  }
  return result.data;
}

async function getAccount(repo: SupabaseGameAppRepository, key: string) {
  const account = await repo.getAccount(key);
  if (!account) {
    throw new UnauthorizedError("Unknown game key");
  }
  return account;
}

// POST /game-app/connect - the game's secret and the player's code, for a key
app.post("/connect", async (c) => {
  const { secret, code } = await readBody(c, ConnectGameSchema);
  const result = await gameAppRepository().connect(secret, code);
  if (result.status !== "ok") {
    throw result.status === "wrong"
      ? new ForbiddenError("Wrong code")
      : new ApiError(410, ErrorCodes.GAME_CODE_EXPIRED, "This code doesn't work anymore");
  }
  const { key, player, scores } = result;
  return c.json({ key, player, scores });
});

app.get("/scores", async (c) => {
  return c.json(await getAccount(gameAppRepository(), gameKey(c)));
});

app.post("/scores", async (c) => {
  const key = gameKey(c);
  const { scores } = await readBody(c, SubmitGameScoresSchema);
  const repo = gameAppRepository();
  for (const score of scores) {
    if (!(await repo.submit(key, score))) {
      throw new UnauthorizedError("Unknown game key");
    }
  }
  const account = await getAccount(repo, key);
  return c.json({ scores: account.scores });
});

app.delete("/connection", async (c) => {
  await gameAppRepository().disconnect(gameKey(c));
  return c.body(null, 204);
});

export default app;
