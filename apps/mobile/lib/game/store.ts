import { GAME_STORE_URLS } from "@prostcounter/shared/game";
import { Linking, Platform } from "react-native";

import { logger } from "@/lib/logger";

/** Null where the game has no app of its own yet. */
export const GAME_STORE_URL: string | null =
  Platform.select({ ios: GAME_STORE_URLS.ios, android: GAME_STORE_URLS.android }) ?? null;

export function openGameStorePage() {
  if (!GAME_STORE_URL) {
    return;
  }
  Linking.openURL(GAME_STORE_URL).catch((error: unknown) => {
    logger.warn("Failed to open the game's store page", { error: String(error) });
  });
}
