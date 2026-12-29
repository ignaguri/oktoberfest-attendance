import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.hoisted(() => vi.fn());
const fetchMock = vi.hoisted(() => vi.fn());

vi.mock("@/utils/supabase/server", () => ({
  createClient: async () => ({ auth: { getSession } }),
}));
vi.mock("@/utils/sentry", () => ({ reportApiException: vi.fn() }));
vi.mock("@/lib/logger", () => ({ logger: { error: vi.fn(), apiRoute: vi.fn() } }));

import { POST } from "./route";

const SITE = "http://localhost:3008";
const CHALLENGE = "0f".repeat(32);
const PAGE = `${SITE}/connect-game?c=${CHALLENGE}&on=iphone`;
const RETURN_URL = "https://biergarten-rush.vercel.app/connected/K7PQ4";

function sayYes({ origin = SITE, on = "iphone" } = {}) {
  return POST(
    new NextRequest(`${SITE}/api/connect-game`, {
      method: "POST",
      headers: { origin, host: "localhost:3008" },
      body: new URLSearchParams({ c: CHALLENGE, on }),
    }),
  );
}

describe("POST /api/connect-game", () => {
  beforeEach(() => {
    getSession.mockReset().mockResolvedValue({ data: { session: { access_token: "jwt" } } });
    fetchMock
      .mockReset()
      .mockResolvedValue(Response.json({ code: "K7PQ4", returnUrl: RETURN_URL }));
    vi.stubGlobal("fetch", fetchMock);
  });

  it("leads to the game as a real redirect", async () => {
    const res = await sayYes();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(RETURN_URL);
    expect(fetchMock).toHaveBeenCalledWith(
      `${SITE}/api/v1/game/connect-codes`,
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer jwt" }),
        body: JSON.stringify({ challenge: CHALLENGE, device: "iphone" }),
      }),
    );
  });

  it("goes back to the page when signed out", async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    const res = await sayYes();
    expect(res.headers.get("location")).toBe(PAGE);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [409, "taken"],
    [500, "failed"],
  ])("tells a %i on the page", async (status, error) => {
    fetchMock.mockResolvedValue(new Response("{}", { status }));
    expect((await sayYes()).headers.get("location")).toBe(`${PAGE}&error=${error}`);
  });

  it("refuses a form from another site, and a broken one", async () => {
    expect((await sayYes({ origin: "https://evil.example" })).status).toBe(403);
    expect((await sayYes({ origin: "null" })).status).toBe(403);
    expect((await sayYes({ on: "fridge" })).headers.get("location")).toBe(`${SITE}/connect-game`);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
