/**
 * Remembers that the "Like it?" message after a game was answered. Kept per
 * phone, not per user: that's where the game's own app gets installed.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import { logger } from "@/lib/logger";

const ANSWERED_KEY = "@prostcounter/game-app-prompt/answered";

export async function isGameAppPromptAnswered(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ANSWERED_KEY)) === "true";
  } catch (error) {
    logger.warn("Failed to read the game app message's state", { error: String(error) });
    return false;
  }
}

export async function saveGameAppPromptAnswered(): Promise<void> {
  try {
    await AsyncStorage.setItem(ANSWERED_KEY, "true");
  } catch (error) {
    logger.warn("Failed to save the game app message's state", { error: String(error) });
  }
}
