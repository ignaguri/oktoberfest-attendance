/**
 * Remembers "Not now" on Home's invite card, per user and festival.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import { logger } from "@/lib/logger";

function getDismissedKey(userId: string, festivalId: string): string {
  return `@prostcounter/invite-card/dismissed/${userId}/${festivalId}`;
}

export async function isInviteCardDismissed(userId: string, festivalId: string): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(getDismissedKey(userId, festivalId))) === "true";
  } catch (error) {
    logger.warn("Failed to read invite card dismissal:", { error });
    return false;
  }
}

export async function dismissInviteCard(userId: string, festivalId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(getDismissedKey(userId, festivalId), "true");
  } catch (error) {
    logger.warn("Failed to save invite card dismissal:", { error });
  }
}
