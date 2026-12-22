/**
 * Geometry of the bottom of a tab screen. The native tab bar and the floating
 * FAB group both sit over the scroll content, so a fixed `pb-20` was shorter
 * than the tab bar alone on Android and left the feed's last row (the Load
 * more button) underneath it.
 */

/**
 * Height the native tab bar takes at the bottom. iOS moves it to the side on
 * the iPhone Duo, where it is part of the right inset instead.
 */
export function nativeTabBarHeight(platformOs: string, insetRight: number): number {
  if (platformOs === "android") {
    return 100;
  }
  return insetRight > 0 ? 0 : 50;
}

interface BottomLayout {
  tabBarHeight: number;
  insetBottom: number;
}

/** Distance from the screen bottom to the FAB group in `app/(tabs)/_layout.tsx`. */
export function fabBottomOffset({ tabBarHeight, insetBottom }: BottomLayout): number {
  const margin = insetBottom === 0 ? 40 : 24;
  return tabBarHeight + margin + insetBottom;
}

// A large Gluestack FAB, plus breathing room above it
const FAB_CLEARANCE = 56 + 16;
// The medium crowd-report FAB and the gap the FAB group stacks it with
const CROWD_FAB_CLEARANCE = 48 + 8;

/** Bottom padding that lets a tab screen's last row scroll clear of the FABs. */
export function tabScreenBottomPadding({
  hasCrowdFab = false,
  ...layout
}: BottomLayout & { hasCrowdFab?: boolean }): number {
  return fabBottomOffset(layout) + FAB_CLEARANCE + (hasCrowdFab ? CROWD_FAB_CLEARANCE : 0);
}
