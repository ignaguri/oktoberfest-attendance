import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => new Map<string, string>());

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
  },
}));

import { closeSignupSource, isSignupSourceClosed } from "../closed";

describe("closing the signup source question", () => {
  beforeEach(() => {
    store.clear();
  });

  it("counts for that user only", async () => {
    await expect(isSignupSourceClosed("ana")).resolves.toBe(false);

    await closeSignupSource("ana");

    await expect(isSignupSourceClosed("ana")).resolves.toBe(true);
    await expect(isSignupSourceClosed("ben")).resolves.toBe(false);
  });
});
