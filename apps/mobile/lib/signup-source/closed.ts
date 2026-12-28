/**
 * Remembers that a user answered or closed Home's "How did you find us?" card.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import { logger } from "@/lib/logger";

function getClosedKey(userId: string): string {
  return `@prostcounter/signup-source/closed/${userId}`;
}

export async function isSignupSourceClosed(userId: string): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(getClosedKey(userId))) === "true";
  } catch (error) {
    logger.warn("Failed to read the signup source card's state:", { error });
    return false;
  }
}

export async function closeSignupSource(userId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(getClosedKey(userId), "true");
  } catch (error) {
    logger.warn("Failed to save the signup source card's state:", { error });
  }
}
