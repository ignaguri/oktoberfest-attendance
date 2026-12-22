// Not in TypeScript's DOM types, since Safari has no lock()
type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
};

const TOUCH_SCREEN_QUERY = "(pointer: coarse)";

/**
 * On touch screens, go fullscreen and sideways: the installed Android app is
 * locked to portrait otherwise. Not on laptops, where Esc would leave
 * fullscreen instead of pausing the game. Call it from a tap.
 */
export async function enterGameFullscreen(): Promise<void> {
  if (!window.matchMedia(TOUCH_SCREEN_QUERY).matches) {
    return;
  }
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    await (screen.orientation as LockableOrientation).lock?.("landscape");
  } catch {
    // iPhones have neither: the game asks to turn the phone
  }
}

export function leaveGameFullscreen(): void {
  if (document.fullscreenElement) {
    void document.exitFullscreen().catch(() => {});
  }
}
