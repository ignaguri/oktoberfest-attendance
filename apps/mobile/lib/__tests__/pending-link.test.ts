import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => new Map<string, string>());

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    removeItem: vi.fn(async (key: string) => {
      store.delete(key);
    }),
  },
}));

import {
  clearPendingLink,
  getPendingPathFromRoute,
  readPendingLink,
  savePendingLink,
} from "../pending-link";

const HOUR_MS = 60 * 60 * 1000;
const INVITE = "/join-group/abc";
const CHALLENGE = "0f".repeat(32);
const CONNECT = `/connect-game?c=${CHALLENGE}&on=iphone`;

describe("pending link", () => {
  beforeEach(() => {
    store.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [["join-group"], { token: "abc" }, INVITE],
    [["join-group", "[token]"], { token: "a/b" }, "/join-group/a%2Fb"],
    [["join-group"], {}, null],
    [["group-detail", "[id]"], { token: "abc" }, null],
    [["connect-game"], { c: CHALLENGE, on: "iphone" }, CONNECT],
    [["connect-game"], { c: "broken", on: "iphone" }, null],
    [["connect-game"], {}, null],
  ])("reads the path from %j with %j", (segments, params, expected) => {
    expect(getPendingPathFromRoute(segments, params)).toBe(expected);
  });

  it("keeps the link until it is cleared", async () => {
    await savePendingLink(INVITE);
    expect(await readPendingLink()).toBe(INVITE);

    await clearPendingLink();
    expect(await readPendingLink()).toBeNull();
  });

  it.each([
    [INVITE, 24],
    [CONNECT, 1],
  ])("forgets %s after %i hours", async (path, hours) => {
    await savePendingLink(path);
    vi.advanceTimersByTime(hours * HOUR_MS);
    expect(await readPendingLink()).toBe(path);

    vi.advanceTimersByTime(1);
    expect(await readPendingLink()).toBeNull();
  });

  it("treats an unreadable value as no link", async () => {
    store.set("@prostcounter/pending-link", "{broken");

    expect(await readPendingLink()).toBeNull();
  });
});
