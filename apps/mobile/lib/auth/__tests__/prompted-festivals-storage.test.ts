import { beforeEach, expect, it, vi } from "vitest";

const store = vi.hoisted(() => new Map<string, string>());

vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(async (key: string) => store.get(key) ?? null),
  setItemAsync: vi.fn(async (key: string, value: string) => {
    store.set(key, value);
  }),
}));

import { LEGACY_FESTIVAL_ID } from "@/lib/notifications/launch-prompt";

import { addPromptedFestivalId, getPromptedFestivalIds } from "../secure-storage";

beforeEach(() => {
  store.clear();
});

it("keeps earlier answers, the old flag included, and adds each festival once", async () => {
  store.set("prostcounter_notification_prompt_shown", "true");
  await addPromptedFestivalId("spring");
  await addPromptedFestivalId("spring");
  await expect(getPromptedFestivalIds()).resolves.toEqual([LEGACY_FESTIVAL_ID, "spring"]);
});
