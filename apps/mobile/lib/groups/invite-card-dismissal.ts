/**
 * Remembers "Not now" on Home's invite card, per user and festival.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import { logger } from "@/lib/logger";

const DISMISSED_KEY = "@prostcounter/invite-card/dismissed";

async function readDismissed(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(DISMISSED_KEY);
    const entries: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(entries) ? entries : [];
  } catch (error) {
    logger.warn("Failed to read invite card dismissal:", { error });
    return [];
  }
}

export async function isInviteCardDismissed(userId: string, festivalId: string): Promise<boolean> {
  return (await readDismissed()).includes(`${userId}:${festivalId}`);
}

export async function dismissInviteCard(userId: string, festivalId: string): Promise<void> {
  const entry = `${userId}:${festivalId}`;
  const others = (await readDismissed()).filter((existing) => existing !== entry);
  try {
    await AsyncStorage.setItem(DISMISSED_KEY, JSON.stringify([...others, entry]));
  } catch (error) {
    logger.warn("Failed to save invite card dismissal:", { error });
  }
}
