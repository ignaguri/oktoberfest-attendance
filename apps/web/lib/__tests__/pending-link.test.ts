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

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { signInToConnect } from "@/components/Game/actions";
import { continueInBrowser } from "@/components/JoinGroup/actions";

import { consumePendingLink, savePendingLink } from "../pending-link";

const DAY_SECONDS = 86400;
const HOUR_SECONDS = 3600;
const CHALLENGE = "0f".repeat(32);

describe("pending link cookie", () => {
  beforeEach(() => {
    cookieJar.clear();
    setCookie.mockClear();
  });

  it.each([
    ["an invite", () => continueInBrowser("a b&c"), "/join-group?token=a%20b%26c", DAY_SECONDS],
    [
      "a game to connect",
      () => signInToConnect({ challenge: CHALLENGE, device: "iphone" }),
      `/connect-game?c=${CHALLENGE}&on=iphone`,
      HOUR_SECONDS,
    ],
  ])("remembers %s for its time, and returns it once", async (_label, save, path, maxAge) => {
    await save();

    expect(setCookie).toHaveBeenCalledWith(
      "pending_link",
      path,
      expect.objectContaining({ maxAge }),
    );
    expect(await consumePendingLink()).toBe(path);
    expect(await consumePendingLink()).toBeNull();
  });

  it("stores it as long as asked, out of reach of scripts", async () => {
    await savePendingLink("/groups", DAY_SECONDS);

    expect(setCookie).toHaveBeenCalledWith(
      "pending_link",
      "/groups",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: DAY_SECONDS,
      }),
    );
  });

  it("leads nowhere but our own site", async () => {
    await savePendingLink("https://evil.example/join-group", DAY_SECONDS);

    expect(await consumePendingLink()).toBeNull();
  });
});
