import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ rpc }) }));

import { app } from "../../index";
import { logger } from "../../lib/logger";

const SECRET = "0f".repeat(32);
const KEY = "ab".repeat(32);
const CODE = "K7PQ4";
const SCORE = { board: "schicht", garden: "isar", points: 968 };
const WEEK_SCORE = { board: "woche", garden: "wiesn", points: 4200 };
const PLAYER = { id: "223e4567-e89b-12d3-a456-426614174000", username: "ignacio" };
const ACCOUNT_ROW = { user_id: PLAYER.id, username: PLAYER.username, scores: [SCORE] };

function answer(results: Record<string, unknown>) {
  rpc.mockImplementation(async (name: string) => ({ data: results[name] ?? null, error: null }));
}

function call(method: string, path: string, { key, body }: { key?: string; body?: unknown } = {}) {
  return app.request(`/game-app${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(key ? { Authorization: `Bearer ${key}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

describe("the routes for the Biergarten Rush apps", () => {
  beforeEach(() => {
    rpc.mockReset();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://localhost:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  });

  it("swaps secret and code for a key, the player and their scores", async () => {
    answer({
      connect_game: [{ status: "ok", game_key: KEY, ...ACCOUNT_ROW }],
    });
    const res = await call("POST", "/connect", { body: { secret: SECRET, code: CODE } });

    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ key: KEY, player: PLAYER, scores: [SCORE] });
    expect(rpc).toHaveBeenCalledWith("connect_game", { p_secret: SECRET, p_code: CODE });
  });

  it.each([
    ["wrong", 403],
    ["gone", 410],
  ])("answers a %s code with %i", async (status, expected) => {
    answer({ connect_game: [{ status }] });
    const res = await call("POST", "/connect", { body: { secret: SECRET, code: CODE } });
    expect(res.status).toBe(expected);
  });

  it("saves scores and answers with all of them, without counting an active day", async () => {
    answer({ submit_game_score_by_key: true, get_game_scores_by_key: [ACCOUNT_ROW] });
    const res = await call("POST", "/scores", { key: KEY, body: { scores: [SCORE, WEEK_SCORE] } });

    expect(await res.json()).toEqual({ scores: [SCORE] });
    expect(rpc.mock.calls).toEqual([
      [
        "submit_game_score_by_key",
        { p_key: KEY, p_board: "schicht", p_garden: "isar", p_points: 968 },
      ],
      [
        "submit_game_score_by_key",
        { p_key: KEY, p_board: "woche", p_garden: "wiesn", p_points: 4200 },
      ],
      ["get_game_scores_by_key", { p_key: KEY }],
    ]);
  });

  it("answers 401 without a key and with an unknown one", async () => {
    expect((await call("GET", "/scores")).status).toBe(401);
    expect(rpc).not.toHaveBeenCalled();

    answer({ submit_game_score_by_key: false, get_game_scores_by_key: [] });
    expect((await call("GET", "/scores", { key: KEY })).status).toBe(401);
    const res = await call("POST", "/scores", { key: KEY, body: { scores: [SCORE] } });
    expect(res.status).toBe(401);
  });

  it.each([
    ["no scores", []],
    ["21 scores", Array.from({ length: 21 }, () => SCORE)],
    ["0 points", [{ ...SCORE, points: 0 }]],
    ["an unknown board", [{ ...SCORE, board: "global" }]],
  ])("refuses %s and saves nothing", async (_label, scores) => {
    const res = await call("POST", "/scores", { key: KEY, body: { scores } });
    expect(res.status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("disconnects", async () => {
    answer({});
    expect((await call("DELETE", "/connection", { key: KEY })).status).toBe(204);
    expect(rpc).toHaveBeenCalledWith("disconnect_game", { p_key: KEY });
  });

  it("keeps secrets, codes and keys out of the log", async () => {
    const spies = (["debug", "info", "warn", "error"] as const).map((level) =>
      vi.spyOn(logger, level),
    );
    answer({ connect_game: [{ status: "wrong" }] });
    await call("POST", "/connect", { body: { secret: SECRET, code: CODE } });
    await call("POST", "/connect", { body: { secret: `${SECRET}x`, code: CODE } });
    await call("GET", "/scores", { key: KEY });

    const logged = JSON.stringify(spies.flatMap((spy) => spy.mock.calls));
    expect(logged).toContain("/game-app/connect");
    for (const hidden of [SECRET, CODE, KEY]) {
      expect(logged).not.toContain(hidden);
    }
  });
});
