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

import { dismissInviteCard, isInviteCardDismissed } from "../invite-card-dismissal";

describe("invite card dismissal", () => {
  beforeEach(() => {
    store.clear();
  });

  it("counts for that user and festival only", async () => {
    await expect(isInviteCardDismissed("ana", "wiesn-2026")).resolves.toBe(false);

    await dismissInviteCard("ana", "wiesn-2026");

    await expect(isInviteCardDismissed("ana", "wiesn-2026")).resolves.toBe(true);
    await expect(isInviteCardDismissed("ana", "starkbierfest-2027")).resolves.toBe(false);
    await expect(isInviteCardDismissed("ben", "wiesn-2026")).resolves.toBe(false);
  });

  it("reads a corrupt stored value as not dismissed", async () => {
    await dismissInviteCard("ana", "wiesn-2026");
    for (const key of store.keys()) {
      store.set(key, "{not json");
    }

    await expect(isInviteCardDismissed("ana", "wiesn-2026")).resolves.toBe(false);
  });
});
