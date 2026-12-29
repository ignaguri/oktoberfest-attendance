import { GAME_STORE_URLS } from "@prostcounter/shared/game";

import { useDevicePlatform } from "@/hooks/use-device-platform";

/** The game's store page for this device. Null where it has no app of its own yet. */
export function useGameStoreUrl(): string | null {
  const { os } = useDevicePlatform();

  switch (os) {
    case "ios":
      return GAME_STORE_URLS.ios;
    case "android":
      return GAME_STORE_URLS.android;
    case "desktop":
      return /Mac/.test(navigator.platform) ? GAME_STORE_URLS.mac : null;
    default:
      return null;
  }
}
