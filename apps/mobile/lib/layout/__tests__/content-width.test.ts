import { describe, expect, it } from "vitest";

import { contentColumn, contentWidth, MAX_CONTENT_WIDTH, photoTileSize } from "../content-width";

const GAP = 4;

function rowWidth(width: number, photos: number): number {
  return photoTileSize({ width, gap: GAP }) * photos + GAP * (photos - 1);
}

describe("content width", () => {
  it("leaves out the side insets and caps wide windows", () => {
    expect(contentWidth({ windowWidth: 440, insetLeft: 0, insetRight: 0 })).toBe(440);
    expect(contentWidth({ windowWidth: 466, insetLeft: 0, insetRight: 84 })).toBe(382);
    expect(contentWidth({ windowWidth: 951, insetLeft: 0, insetRight: 84 })).toBe(
      MAX_CONTENT_WIDTH,
    );
  });

  it("centers the column between the side insets", () => {
    expect(contentColumn({ windowWidth: 951, insetLeft: 0, insetRight: 84 })).toEqual({
      width: MAX_CONTENT_WIDTH,
      marginLeft: 113.5,
    });
    expect(contentColumn({ windowWidth: 466, insetLeft: 84, insetRight: 0 })).toEqual({
      width: 382,
      marginLeft: 84,
    });
  });

  it("fills the row with three photos on phones and four when wide", () => {
    expect(rowWidth(343, 3)).toBeCloseTo(343);
    expect(rowWidth(350, 3)).toBeCloseTo(350);
    expect(rowWidth(408, 3)).toBeCloseTo(408);
    expect(rowWidth(608, 4)).toBeCloseTo(608);
  });
});
