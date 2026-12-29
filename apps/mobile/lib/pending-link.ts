/**
 * Remembers a group invite that was opened while signed out, so the app can
 * open it again after sign-in.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import { logger } from "@/lib/logger";

const PENDING_INVITE_KEY = "@prostcounter/groups/pending-invite";
const PENDING_INVITE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

interface PendingInvite {
  token: string;
  savedAt: number;
}

/** Matches both invite routes: /join-group?token=TOKEN and /join-group/TOKEN */
export function getInviteTokenFromRoute(
  segments: readonly string[],
  params: { token?: string | string[] },
): string | null {
  if (segments[0] !== "join-group" || typeof params.token !== "string") {
    return null;
  }
  return params.token || null;
}

export async function savePendingInvite(token: string): Promise<void> {
  try {
    const invite: PendingInvite = { token, savedAt: Date.now() };
    await AsyncStorage.setItem(PENDING_INVITE_KEY, JSON.stringify(invite));
  } catch (error) {
    logger.warn("Failed to save pending invite:", { error });
  }
}

/** The waiting invite, or null when there is none or it is over 24 hours old. */
export async function readPendingInvite(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_INVITE_KEY);
    if (!raw) {
      return null;
    }

    const invite = JSON.parse(raw) as PendingInvite;
    const isExpired = Date.now() - invite.savedAt > PENDING_INVITE_MAX_AGE_MS;
    return isExpired ? null : invite.token;
  } catch (error) {
    logger.warn("Failed to read pending invite:", { error });
    return null;
  }
}

export async function clearPendingInvite(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PENDING_INVITE_KEY);
  } catch (error) {
    logger.warn("Failed to clear pending invite:", { error });
  }
}
