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
  clearPendingInvite,
  getInviteTokenFromRoute,
  readPendingInvite,
  savePendingInvite,
} from "../pending-invite";

describe("pending group invite", () => {
  beforeEach(() => {
    store.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [["join-group"], { token: "abc" }, "abc"],
    [["join-group", "[token]"], { token: "abc" }, "abc"],
    [["join-group"], {}, null],
    [["group-detail", "[id]"], { token: "abc" }, null],
  ])("reads the token from %j with %j", (segments, params, expected) => {
    expect(getInviteTokenFromRoute(segments, params)).toBe(expected);
  });

  it("keeps the invite until it is cleared", async () => {
    await savePendingInvite("abc");
    expect(await readPendingInvite()).toBe("abc");

    await clearPendingInvite();
    expect(await readPendingInvite()).toBeNull();
  });

  it("forgets the invite after 24 hours", async () => {
    await savePendingInvite("abc");
    vi.advanceTimersByTime(24 * 60 * 60 * 1000);
    expect(await readPendingInvite()).toBe("abc");

    vi.advanceTimersByTime(1);
    expect(await readPendingInvite()).toBeNull();
  });

  it("treats an unreadable value as no invite", async () => {
    store.set("@prostcounter/groups/pending-invite", "{broken");

    expect(await readPendingInvite()).toBeNull();
  });
});
