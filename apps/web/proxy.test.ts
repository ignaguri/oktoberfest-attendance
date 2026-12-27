import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/utils/supabase/middleware", () => ({ updateSession: vi.fn() }));

import { proxy } from "./proxy";

const OWN_PAGE = "https://www.prostcounter.fun/update-password";

describe("proxy ?redirectUrl=", () => {
  it.each([
    [OWN_PAGE, OWN_PAGE],
    ["https://evil.example", null],
  ])("sends %s to %s", async (target, expected) => {
    const url = `https://www.prostcounter.fun/?redirectUrl=${encodeURIComponent(target)}`;
    const response = await proxy(new NextRequest(url));

    expect(response.headers.get("location")).toBe(expected);
  });
});
