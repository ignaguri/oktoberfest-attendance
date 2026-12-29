import { describe, expect, it } from "vitest";

import { connectGamePath, parseConnectParams } from "./connect";

const CHALLENGE = "0f".repeat(32);

describe("parseConnectParams", () => {
  it("reads what the game sends, and back", () => {
    const params = parseConnectParams(CHALLENGE, "iphone");
    expect(params).toEqual({ challenge: CHALLENGE, device: "iphone" });
    expect(connectGamePath(params!)).toBe(`/connect-game?c=${CHALLENGE}&on=iphone`);
  });

  it.each([
    ["a short challenge", "0f", "iphone"],
    ["uppercase", CHALLENGE.toUpperCase(), "iphone"],
    ["an unknown device", CHALLENGE, "fridge"],
    ["nothing", undefined, undefined],
    ["a repeated parameter", [CHALLENGE, CHALLENGE], "iphone"],
  ])("refuses %s", (_label, c, on) => {
    expect(parseConnectParams(c, on)).toBeNull();
  });
});
