/**
 * Remembers a link that was opened while signed out, like a group invite, so
 * the app can open it again after sign-in.
 */

import { connectGamePath, parseConnectParams } from "@prostcounter/shared/game";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { logger } from "@/lib/logger";

const PENDING_LINK_KEY = "@prostcounter/pending-link";
const HOUR_MS = 60 * 60 * 1000;
const INVITE_MAX_AGE_MS = 24 * HOUR_MS;
/** Someone is waiting in the game, or gave up */
const CONNECT_GAME_MAX_AGE_MS = HOUR_MS;

/** The screens that links open, by their first route segment. */
const JOIN_GROUP = "join-group";
const CONNECT_GAME = "connect-game";

interface PendingLink {
  path: string;
  expiresAt: number;
}

export function isLinkScreen(segments: readonly string[]): boolean {
  return segments[0] === JOIN_GROUP || segments[0] === CONNECT_GAME;
}

/** The path to open again: /join-group?token=TOKEN, /join-group/TOKEN or /connect-game?c=...&on=... */
export function getPendingPathFromRoute(
  segments: readonly string[],
  params: Partial<Record<"token" | "c" | "on", string | string[]>>,
): string | null {
  if (segments[0] === JOIN_GROUP && typeof params.token === "string" && params.token) {
    return `/${JOIN_GROUP}/${encodeURIComponent(params.token)}`;
  }
  if (segments[0] === CONNECT_GAME) {
    const request = parseConnectParams(params.c, params.on);
    return request && connectGamePath(request);
  }
  return null;
}

export async function savePendingLink(path: string): Promise<void> {
  try {
    const maxAge = path.startsWith(`/${CONNECT_GAME}`)
      ? CONNECT_GAME_MAX_AGE_MS
      : INVITE_MAX_AGE_MS;
    const link: PendingLink = { path, expiresAt: Date.now() + maxAge };
    await AsyncStorage.setItem(PENDING_LINK_KEY, JSON.stringify(link));
  } catch (error) {
    logger.warn("Failed to save pending link:", { error });
  }
}

/** The waiting path, or null when there is none or it is too old. */
export async function readPendingLink(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_LINK_KEY);
    if (!raw) {
      return null;
    }

    const link = JSON.parse(raw) as PendingLink;
    return Date.now() > link.expiresAt ? null : link.path;
  } catch (error) {
    logger.warn("Failed to read pending link:", { error });
    return null;
  }
}

export async function clearPendingLink(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PENDING_LINK_KEY);
  } catch (error) {
    logger.warn("Failed to clear pending link:", { error });
  }
}
