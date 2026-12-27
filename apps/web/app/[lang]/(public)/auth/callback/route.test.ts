import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const exchangeCodeForSession = vi.hoisted(() => vi.fn());
const consumePendingInvite = vi.hoisted(() => vi.fn());

vi.mock("@/utils/supabase/server", () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession } }),
}));
vi.mock("@/lib/pending-invite", () => ({ consumePendingInvite }));
vi.mock("@/lib/logger", () => ({ logger: { error: vi.fn(), apiRoute: vi.fn() } }));

import { GET } from "./route";

describe("auth callback with a waiting group invite", () => {
  beforeEach(() => {
    exchangeCodeForSession.mockReset().mockResolvedValue({ error: null });
    consumePendingInvite.mockReset().mockResolvedValue("/join-group?token=abc");
  });

  it("goes back to the invite after a Google or Apple login", async () => {
    const res = await GET(
      new NextRequest("http://localhost/auth/callback?code=ok&redirect=/profile"),
    );

    expect(res.headers.get("location")).toBe("http://localhost/join-group?token=abc");
  });

  it("keeps the invite when the login fails", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: new Error("bad code") });

    await GET(new NextRequest("http://localhost/auth/callback?code=bad"));

    expect(consumePendingInvite).not.toHaveBeenCalled();
  });
});
