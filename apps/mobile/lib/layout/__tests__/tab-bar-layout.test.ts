import { describe, expect, it } from "vitest";

import { fabBottomOffset, nativeTabBarHeight, tabScreenBottomPadding } from "../tab-bar-layout";

describe("tab bar layout", () => {
  it("takes no height at the bottom when iOS puts the tab bar on the side", () => {
    expect(nativeTabBarHeight("ios", 0)).toBe(50);
    expect(nativeTabBarHeight("ios", 84)).toBe(0);
    expect(nativeTabBarHeight("android", 48)).toBe(100);
  });

  it("floats the FABs above the tab bar and the home indicator", () => {
    expect(fabBottomOffset({ tabBarHeight: 50, insetBottom: 34 })).toBe(50 + 24 + 34);
    expect(fabBottomOffset({ tabBarHeight: 100, insetBottom: 0 })).toBe(100 + 40);
  });

  it("pads a tab screen so its last row clears the FABs", () => {
    const layout = { tabBarHeight: 100, insetBottom: 0 };
    expect(tabScreenBottomPadding(layout)).toBeGreaterThan(fabBottomOffset(layout) + 56);
  });

  it("adds room for the crowd FAB stacked above the attendance one", () => {
    const layout = { tabBarHeight: 50, insetBottom: 34 };
    expect(tabScreenBottomPadding({ ...layout, hasCrowdFab: true })).toBeGreaterThan(
      tabScreenBottomPadding(layout) + 48,
    );
  });
});
