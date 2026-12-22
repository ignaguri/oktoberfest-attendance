// Not in TypeScript's DOM types, since Safari has no lock()
type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: "landscape") => Promise<void>;
};

const TOUCH_SCREEN_QUERY = "(pointer: coarse)";

let isGameOpen = false;

/**
 * On touch screens, go fullscreen and sideways: the installed Android app is
 * locked to portrait otherwise. Not on laptops, where Esc would leave
 * fullscreen instead of pausing the game. Call it from a tap.
 */
export async function enterGameFullscreen(): Promise<void> {
  if (!window.matchMedia(TOUCH_SCREEN_QUERY).matches) {
    return;
  }
  isGameOpen = true;
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    // The game can be closed before the browser is done going fullscreen
    if (!isGameOpen) {
      leaveGameFullscreen();
      return;
    }
    await (screen.orientation as LockableOrientation).lock?.("landscape");
  } catch {
    // iPhones have neither: the game asks to turn the phone
  }
}

export function leaveGameFullscreen(): void {
  isGameOpen = false;
  if (document.fullscreenElement) {
    void document.exitFullscreen().catch(() => {});
  }
}
