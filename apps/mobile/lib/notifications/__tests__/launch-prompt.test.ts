import { describe, expect, it } from "vitest";

import {
  LEGACY_FESTIVAL_ID,
  parsePromptedFestivalIds,
  shouldShowLaunchPrompt,
} from "../launch-prompt";

const ready = {
  isAuthenticated: true,
  isWeb: false,
  isPermissionLoading: false,
  permissionStatus: "undetermined" as const,
  promptedFestivalIds: [] as string[],
  festivalId: "spring" as string | null,
  isFestivalLiveOrUpcoming: true,
  hasAskedThisSession: false,
};

describe("shouldShowLaunchPrompt", () => {
  it("shows on the first login, whatever the festival", () => {
    expect(shouldShowLaunchPrompt(ready)).toBe(true);
    expect(shouldShowLaunchPrompt({ ...ready, isFestivalLiveOrUpcoming: false })).toBe(true);
    expect(shouldShowLaunchPrompt({ ...ready, festivalId: null })).toBe(true);
  });

  it("shows once more for a different festival that is live or upcoming", () => {
    const prompted = { ...ready, promptedFestivalIds: ["autumn"] };
    expect(shouldShowLaunchPrompt(prompted)).toBe(true);
    expect(shouldShowLaunchPrompt({ ...prompted, isFestivalLiveOrUpcoming: false })).toBe(false);
    expect(shouldShowLaunchPrompt({ ...prompted, festivalId: "autumn" })).toBe(false);
    expect(shouldShowLaunchPrompt({ ...prompted, festivalId: null })).toBe(false);
  });

  it("stays closed for a festival answered before the last one", () => {
    const promptedFestivalIds = ["spring", "autumn"];
    expect(shouldShowLaunchPrompt({ ...ready, promptedFestivalIds })).toBe(false);
  });

  it.each([
    { isAuthenticated: false },
    { isWeb: true },
    { isPermissionLoading: true },
    { permissionStatus: "granted" as const },
    { permissionStatus: "denied" as const },
    { hasAskedThisSession: true },
  ])("stays closed with %j", (override) => {
    expect(shouldShowLaunchPrompt({ ...ready, ...override })).toBe(false);
  });
});

describe("parsePromptedFestivalIds", () => {
  it.each([
    [null, []],
    ["false", []],
    ["true", [LEGACY_FESTIVAL_ID]],
    ["spring", ["spring"]],
    ["spring,autumn", ["spring", "autumn"]],
  ])("reads the stored value %s as %j", (raw, expected) => {
    expect(parsePromptedFestivalIds(raw)).toEqual(expected);
  });
});
