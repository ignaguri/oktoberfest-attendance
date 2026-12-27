import { describe, expect, it, vi } from "vitest";

import {
  countDeclinesFor,
  EMPTY_CONTEXTUAL_ASK_STATE,
  parseContextualAskState,
  runContextualAskPrimary,
  withDecline,
} from "../contextual-ask";
import { LEGACY_FESTIVAL_ID, NO_FESTIVAL_ID } from "../launch-prompt";

describe("parseContextualAskState", () => {
  it("starts empty when nothing is stored", () => {
    expect(parseContextualAskState(null)).toEqual(EMPTY_CONTEXTUAL_ASK_STATE);
  });

  it("reads a stored state", () => {
    const state = {
      declinesByFestival: { spring: 2, autumn: 1 },
      lastDeclinedAt: "2026-09-10T08:00:00.000Z",
    };
    expect(parseContextualAskState(JSON.stringify(state))).toEqual(state);
  });

  it("books declines stored without a festival on Oktoberfest 2026", () => {
    const raw = JSON.stringify({ declineCount: 2, lastDeclinedAt: "2026-09-10T08:00:00.000Z" });
    expect(parseContextualAskState(raw)).toEqual({
      declinesByFestival: { [LEGACY_FESTIVAL_ID]: 2 },
      lastDeclinedAt: "2026-09-10T08:00:00.000Z",
    });
  });

  it("falls back to empty for corrupt or wrongly shaped values", () => {
    expect(parseContextualAskState("not json")).toEqual(EMPTY_CONTEXTUAL_ASK_STATE);
    expect(parseContextualAskState("[]")).toEqual(EMPTY_CONTEXTUAL_ASK_STATE);
    expect(
      parseContextualAskState(JSON.stringify({ declineCount: -1, lastDeclinedAt: null })),
    ).toEqual(EMPTY_CONTEXTUAL_ASK_STATE);
    expect(
      parseContextualAskState(
        JSON.stringify({ declinesByFestival: { a: 1.5 }, lastDeclinedAt: null }),
      ),
    ).toEqual(EMPTY_CONTEXTUAL_ASK_STATE);
    expect(
      parseContextualAskState(JSON.stringify({ declineCount: 1, lastDeclinedAt: "nope" })),
    ).toEqual(EMPTY_CONTEXTUAL_ASK_STATE);
  });
});

const declined = {
  declinesByFestival: { autumn: 3, spring: 1 },
  lastDeclinedAt: "2026-09-20T12:00:00.000Z",
};

describe("countDeclinesFor", () => {
  it("counts declines for the selected festival only", () => {
    expect(countDeclinesFor(declined, "autumn")).toBe(3);
    expect(countDeclinesFor(declined, "spring")).toBe(1);
    expect(countDeclinesFor(declined, "summer")).toBe(0);
  });

  it("uses the highest count while no festival is loaded", () => {
    expect(countDeclinesFor(declined, null)).toBe(3);
    expect(countDeclinesFor(EMPTY_CONTEXTUAL_ASK_STATE, null)).toBe(0);
  });
});

describe("withDecline", () => {
  const now = new Date("2027-03-01T12:00:00.000Z");

  it("adds to one festival and keeps the others", () => {
    expect(withDecline(declined, "spring", now)).toEqual({
      declinesByFestival: { autumn: 3, spring: 2 },
      lastDeclinedAt: now.toISOString(),
    });
  });

  it("counts a decline while no festival is loaded", () => {
    expect(withDecline(EMPTY_CONTEXTUAL_ASK_STATE, null, now)).toEqual({
      declinesByFestival: { [NO_FESTIVAL_ID]: 1 },
      lastDeclinedAt: now.toISOString(),
    });
  });
});

function makeDeps(overrides: Partial<Parameters<typeof runContextualAskPrimary>[0]> = {}) {
  return {
    permissionStatus: "undetermined" as const,
    requestPermission: vi.fn(async () => true),
    register: vi.fn(async () => true),
    openSettings: vi.fn(async () => {}),
    recordDecline: vi.fn(async () => {}),
    ...overrides,
  };
}

describe("runContextualAskPrimary", () => {
  it("asks the OS and registers the device when granted", async () => {
    const deps = makeDeps();
    await expect(runContextualAskPrimary(deps)).resolves.toBe("registered");
    expect(deps.requestPermission).toHaveBeenCalledOnce();
    expect(deps.register).toHaveBeenCalledOnce();
    expect(deps.recordDecline).not.toHaveBeenCalled();
    expect(deps.openSettings).not.toHaveBeenCalled();
  });

  it("records a decline when the OS prompt is refused", async () => {
    const deps = makeDeps({ requestPermission: vi.fn(async () => false) });
    await expect(runContextualAskPrimary(deps)).resolves.toBe("declined");
    expect(deps.recordDecline).toHaveBeenCalledOnce();
    expect(deps.register).not.toHaveBeenCalled();
  });

  it("opens settings when denied and records a decline, without asking the OS", async () => {
    const deps = makeDeps({ permissionStatus: "denied" });
    await expect(runContextualAskPrimary(deps)).resolves.toBe("opened_settings");
    expect(deps.openSettings).toHaveBeenCalledOnce();
    expect(deps.requestPermission).not.toHaveBeenCalled();
    expect(deps.recordDecline).toHaveBeenCalledOnce();
  });
});
