import { describe, expect, it } from "vitest";

import { safeRedirectPath } from "../utils/safeRedirect";

describe("safeRedirectPath", () => {
  it.each([
    ["/home?feedback=bug", "/home?feedback=bug"],
    ["/groups/123#members", "/groups/123#members"],
    ["https://www.prostcounter.fun/update-password", "/update-password"],
  ])("keeps %s", (target, expected) => {
    expect(safeRedirectPath(target, "https://www.prostcounter.fun")).toBe(expected);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "https://www.prostcounter.fun.evil.example/home",
    "javascript:alert(1)",
    "blob:https://www.prostcounter.fun/x",
    "",
    null,
  ])("rejects %j", (target) => {
    expect(safeRedirectPath(target, "https://www.prostcounter.fun")).toBeNull();
  });
});
