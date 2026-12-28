import { describe, expect, it } from "vitest";

import { cameThroughInvite, isWithinSignupSourceWindow } from "./signup-source";

describe("isWithinSignupSourceWindow", () => {
  const now = new Date("2027-04-20T12:00:00Z");

  it.each([
    ["2027-04-20T11:59:00Z", true],
    ["2027-04-06T12:00:01Z", true],
    ["2027-04-06T11:59:59Z", false],
    // The phone's clock runs behind
    ["2027-04-20T12:05:00Z", true],
    [undefined, false],
  ])("account created at %s: %s", (createdAt, expected) => {
    expect(isWithinSignupSourceWindow(createdAt, now)).toBe(expected);
  });
});

describe("cameThroughInvite", () => {
  it("is unknown until the groups are known", () => {
    expect(cameThroughInvite("ana", null)).toBeNull();
  });

  it("is true only for someone in another user's group", () => {
    expect(cameThroughInvite("ana", [])).toBe(false);
    expect(cameThroughInvite("ana", [{ createdBy: "ana" }])).toBe(false);
    expect(cameThroughInvite("ana", [{ createdBy: "ana" }, { createdBy: "ben" }])).toBe(true);
  });
});
