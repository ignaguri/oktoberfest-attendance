import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const consumePendingInvite = vi.hoisted(() => vi.fn());

vi.mock("@/utils/supabase/server", () => ({
  createClient: async () => ({ auth: { verifyOtp: async () => ({ error: null }) } }),
}));
vi.mock("@/lib/pending-invite", () => ({ consumePendingInvite }));

import { GET } from "./route";

describe("auth confirm with a waiting group invite", () => {
  beforeEach(() => {
    consumePendingInvite.mockReset().mockResolvedValue("/join-group?token=abc");
  });

  it("goes back to the invite after confirming the email", async () => {
    const res = await GET(
      new NextRequest("http://localhost/auth/confirm?token_hash=h&type=signup"),
    );

    expect(res.headers.get("location")).toBe("http://localhost/join-group?token=abc");
  });

  it("leaves the invite alone on a password reset", async () => {
    const res = await GET(
      new NextRequest(
        "http://localhost/auth/confirm?token_hash=h&type=recovery&next=/update-password",
      ),
    );

    expect(res.headers.get("location")).toBe("http://localhost/update-password");
    expect(consumePendingInvite).not.toHaveBeenCalled();
  });
});
