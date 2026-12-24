import { describe, expect, it } from "vitest";

import { buildContextMessage, parseGameMessage } from "./messages";

const READY = { source: "biergarten-rush", v: 1, type: "ready" };
const SCORE = { ...READY, type: "score", board: "schicht", garden: "turm", points: 968 };

describe("parseGameMessage", () => {
  it("reads ready and score", () => {
    expect(parseGameMessage(JSON.stringify(READY))).toEqual({
      type: "ready",
      source: "biergarten-rush",
    });
    expect(parseGameMessage(JSON.stringify(SCORE))).toEqual({
      type: "score",
      board: "schicht",
      garden: "turm",
      points: 968,
    });
  });

  it("still reads a game from before the rename", () => {
    const source = "beer-garden-rush";
    expect(parseGameMessage(JSON.stringify({ ...READY, source }))).toEqual({
      type: "ready",
      source,
    });
  });

  it.each([
    ["another source", JSON.stringify({ ...READY, source: "react-devtools" })],
    ["a newer version", JSON.stringify({ ...READY, v: 2 })],
    ["an unknown board", JSON.stringify({ ...SCORE, board: "global" })],
    ["0 points", JSON.stringify({ ...SCORE, points: 0 })],
    ["points with decimals", JSON.stringify({ ...SCORE, points: 9.5 })],
    ["text that isn't JSON", "ready"],
    ["data that isn't text", READY],
  ])("ignores %s", (_label, data) => {
    expect(parseGameMessage(data)).toBeNull();
  });
});

// The game silently ignores a message of any other shape or name
it.each(["biergarten-rush", "beer-garden-rush"] as const)(
  "answers %s in its own name",
  (source) => {
    const bests = { schicht: { garden: "turm", points: 968 } };

    expect(JSON.parse(buildContextMessage(source, "player-1", bests))).toEqual({
      source,
      v: 1,
      type: "context",
      player: { id: "player-1" },
      bests,
    });
  },
);
