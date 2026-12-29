import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createMockChain,
  createMockSupabase,
  mockSupabaseSuccess,
} from "../../__tests__/helpers/mock-supabase";
import {
  createAuthRequest,
  createMockUser,
  createTestApp,
} from "../../__tests__/helpers/test-server";
import { app as realApp } from "../../index";
import gameRoutes from "../game.route";

const GROUP_ID = "923e4567-e89b-12d3-a456-426614174000";

describe("Game Routes - Unit Tests", () => {
  let app: ReturnType<typeof createTestApp>;
  let mockSupabase: ReturnType<typeof createMockSupabase>;

  beforeEach(() => {
    app = createTestApp();
    mockSupabase = createMockSupabase();
    app.use("*", async (c, next) => {
      c.set("user", createMockUser());
      c.set("supabase", mockSupabase);
      await next();
    });
    app.route("/", gameRoutes);
  });

  function submit(score: unknown) {
    return app.request(
      createAuthRequest("/game/scores", { method: "POST", body: JSON.stringify(score) }),
    );
  }

  it("saves a valid score", async () => {
    const res = await submit({ board: "schicht", garden: "isar", points: 968 });

    expect(res.status).toBe(200);
    expect(mockSupabase.rpc).toHaveBeenCalledWith("submit_game_score", {
      p_board: "schicht",
      p_garden: "isar",
      p_points: 968,
    });
  });

  it.each([
    ["an unknown board", { board: "global", garden: "isar", points: 968 }],
    ["0 points", { board: "schicht", garden: "isar", points: 0 }],
  ])("rejects %s with 400", async (_label, score) => {
    const res = await submit(score);

    expect(res.status).toBe(400);
    expect(mockSupabase.rpc).not.toHaveBeenCalled();
  });

  it("answers a yes with a code and the way back to the game, or 409", async () => {
    const request = () =>
      createAuthRequest("/game/connect-codes", {
        method: "POST",
        body: JSON.stringify({ challenge: "0f".repeat(32), device: "mac" }),
      });

    vi.mocked(mockSupabase.rpc).mockResolvedValueOnce({ data: "K7PQ4", error: null } as never);
    const res = await app.request(request());
    expect(await res.json()).toEqual({
      code: "K7PQ4",
      returnUrl: "https://biergarten-rush.vercel.app/connected/K7PQ4",
    });

    expect((await app.request(request())).status).toBe(409);
  });

  it("answers 403 for a group the user isn't in", async () => {
    vi.mocked(mockSupabase.from)
      .mockReturnValueOnce(
        createMockChain(
          mockSupabaseSuccess({
            id: GROUP_ID,
            name: "Private Group",
            winning_criteria: { id: 1, name: "total_beers" },
          }),
        ),
      )
      .mockReturnValueOnce(createMockChain({ data: null, error: null, count: 2 }))
      .mockReturnValueOnce(createMockChain({ data: null, error: null }));

    const res = await app.request(createAuthRequest(`/groups/${GROUP_ID}/game-leaderboard`));

    expect(res.status).toBe(403);
  });

  // Any unknown /v1 path answers 401 too, so also check that the real app has the route
  it.each([
    ["GET", "/v1/game/context"],
    ["POST", "/v1/game/scores"],
    ["GET", "/v1/groups/:id/game-leaderboard"],
  ])("is mounted behind auth: %s %s", async (method, path) => {
    expect(realApp.routes).toContainEqual(expect.objectContaining({ method, path }));

    const res = await realApp.request(path.replace(":id", GROUP_ID), { method });

    expect(res.status).toBe(401);
  });
});
