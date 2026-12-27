import { describe, expect, it } from "vitest";

import { toPermissionStatus } from "../permission-status";

describe("toPermissionStatus", () => {
  it.each([
    ["granted", true, true, "granted"],
    ["undetermined", true, false, "undetermined"],
    // Fresh install on Android 13+, or refused once
    ["denied", true, false, "undetermined"],
    // Blocked for good, iPhone, Android 12 and older
    ["denied", false, false, "denied"],
    // Permission given, notifications switched off: a request shows no dialog
    ["denied", true, true, "denied"],
  ])("maps %s, canAskAgain %s, granted %s to %s", (status, canAskAgain, granted, expected) => {
    expect(toPermissionStatus({ status, canAskAgain, granted })).toBe(expected);
  });
});
