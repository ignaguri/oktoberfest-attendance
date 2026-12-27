import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = vi.hoisted(() => new Map<string, string>());
const setCookie = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string, options: object) => {
      cookieJar.set(name, value);
      setCookie(name, value, options);
    },
    delete: (name: string) => cookieJar.delete(name),
  }),
}));

import { consumePendingInvite, savePendingInvite } from "../pending-invite";

describe("pending invite cookie", () => {
  beforeEach(() => {
    cookieJar.clear();
    setCookie.mockClear();
  });

  it("returns the invite path once, then nothing", async () => {
    await savePendingInvite("a b&c");

    expect(await consumePendingInvite()).toBe("/join-group?token=a%20b%26c");
    expect(await consumePendingInvite()).toBeNull();
  });

  it("stores the token for 24 hours, out of reach of scripts", async () => {
    await savePendingInvite("abc");

    expect(setCookie).toHaveBeenCalledWith(
      "pending_invite",
      "abc",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 86400 }),
    );
  });
});
