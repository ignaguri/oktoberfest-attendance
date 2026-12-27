import type { LocationSession } from "@prostcounter/shared";
import type { LocationObject } from "expo-location";

import { apiClient } from "@/lib/api-client";
import { logger } from "@/lib/logger";

type SharedSession = Pick<LocationSession, "id" | "expiresAt">;

/** Milliseconds until the session ends; negative once it's over. */
export function msUntilSessionEnd({ expiresAt }: Pick<SharedSession, "expiresAt">): number {
  return new Date(expiresAt).getTime() - Date.now();
}

/**
 * Sends positions to one session. It is handed the session rather than reading
 * it from React state: a watcher keeps its first callback, so state read there
 * stays what it was before the session existed.
 */
export function createLocationSender(
  session: SharedSession,
  onExpired: () => Promise<void> | void,
) {
  return async (position: LocationObject): Promise<void> => {
    if (msUntilSessionEnd(session) <= 0) {
      await onExpired();
      return;
    }

    try {
      await apiClient.location.updateLocation(session.id, {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? undefined,
        timestamp: new Date(position.timestamp).toISOString(),
      });
    } catch (error) {
      logger.error("Error updating location", error);
    }
  };
}
