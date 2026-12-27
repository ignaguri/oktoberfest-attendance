import { useFestival } from "@prostcounter/shared/contexts";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { setClientPushPermission } from "@/lib/api-client";
import {
  addPromptedFestivalId,
  clearFCMToken,
  getNotificationPermissionStatus,
  getPromptedFestivalIds,
  getStoredFCMToken,
  type NotificationPermissionStatus,
  setNotificationPermissionStatus,
  storeFCMToken as saveExpoPushToken,
} from "@/lib/auth/secure-storage";
import { logger } from "@/lib/logger";
import { NO_FESTIVAL_ID } from "@/lib/notifications/launch-prompt";
import { toPermissionStatus } from "@/lib/notifications/permission-status";
import { isPushServiceUnavailableError } from "@/lib/notifications/push-registration-rules";

/**
 * Expo Project ID for push tokens
 * Read from app.config.ts via Constants.expoConfig
 */
const EXPO_PROJECT_ID = Constants.expoConfig?.extra?.eas?.projectId;

/**
 * Notification Context Type
 */
interface NotificationContextType {
  // Permission state
  permissionStatus: NotificationPermissionStatus;
  /** Festivals the launch prompt was answered for. */
  promptedFestivalIds: string[];
  isPermissionLoading: boolean;

  // Push token state (Expo Push Token)
  expoPushToken: string | null;
  isTokenLoading: boolean;

  // Registration state (isRegistered means registered with Novu, not just token obtained)
  isRegistered: boolean;
  isRegistering: boolean;

  // Actions
  /** Pass the festival a prompt was shown for; defaults to the selected one. */
  requestPermission: (askedFestivalId?: string | null) => Promise<boolean>;
  markPromptAsShown: (askedFestivalId: string | null) => Promise<void>;
  registerForPushNotifications: (userProfile?: {
    email?: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  }) => Promise<string | null>;
  markAsRegisteredWithNovu: () => void;
  clearNotificationState: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

/**
 * Notification Provider
 *
 * Manages notification permissions, Expo push tokens, and Novu registration.
 * Uses Expo Push Notifications (not FCM) for simpler setup.
 */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const { currentFestival } = useFestival();
  const currentFestivalId = currentFestival?.id ?? null;

  // Permission state
  const [permissionStatus, setPermissionStatusState] =
    useState<NotificationPermissionStatus>("undetermined");
  const [promptedFestivalIds, setPromptedFestivalIds] = useState<string[]>([]);
  const [isPermissionLoading, setIsPermissionLoading] = useState(true);

  // Push token state (Expo Push Token)
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState(true);

  // Registration state
  const [isRegistered, setIsRegistered] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Reported to the API on every request (X-Client-Push-Permission) so
  // user_active_days shows which app users have notifications off. Unknown while
  // the permission is still being read, so nothing is sent then.
  useEffect(() => {
    setClientPushPermission(isPermissionLoading ? undefined : permissionStatus);
  }, [isPermissionLoading, permissionStatus]);

  /**
   * Get Expo push token
   */
  const getExpoPushToken = useCallback(async (): Promise<string | null> => {
    try {
      // Validate EXPO_PROJECT_ID is set before attempting to get token
      if (!EXPO_PROJECT_ID) {
        logger.error("EAS project ID is not configured in app.config.ts. Cannot get push token.");
        return null;
      }

      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: EXPO_PROJECT_ID,
      });

      return tokenData.data;
    } catch (error) {
      if (isPushServiceUnavailableError(error)) {
        logger.warn("Push token unavailable on this device:", { error: String(error) });
      } else {
        logger.error("Error getting Expo push token:", error);
      }
      return null;
    }
  }, []);

  /**
   * Load initial notification state from storage and sync with device permission
   */
  useEffect(() => {
    async function loadNotificationState() {
      try {
        const [storedFestivalIds, storedStatus, storedToken] = await Promise.all([
          getPromptedFestivalIds(),
          getNotificationPermissionStatus(),
          getStoredFCMToken(), // Legacy name, but stores Expo push token now
        ]);

        setPromptedFestivalIds(storedFestivalIds);
        if (storedToken) {
          setExpoPushToken(storedToken);
          // Note: Don't auto-set isRegistered - this only means we have a token locally
          // The token may not have been successfully registered with Novu
          // isRegistered should only be set after successful Novu registration
        }

        // Check actual device permission status and sync with stored state
        const actualStatus = toPermissionStatus(await Notifications.getPermissionsAsync());

        // If device status differs from stored status, use device status (source of truth)
        if (actualStatus !== storedStatus) {
          logger.debug(`Syncing permission status: stored=${storedStatus}, device=${actualStatus}`);
          setPermissionStatusState(actualStatus);
          await setNotificationPermissionStatus(actualStatus);
        } else if (storedStatus) {
          setPermissionStatusState(storedStatus);
        } else {
          setPermissionStatusState(actualStatus);
        }

        // If permission is granted but no token stored, try to get one
        if (actualStatus === "granted" && !storedToken) {
          logger.debug("Permission granted but no token, attempting to get Expo push token...");
          const token = await getExpoPushToken();
          if (token) {
            await saveExpoPushToken(token);
            setExpoPushToken(token);
            // Note: Don't auto-set isRegistered - token obtained but not registered with Novu yet
            logger.debug("Successfully obtained and stored Expo push token:", {
              tokenPreview: token.substring(0, 30) + "...",
            });
          }
        }
      } catch (error) {
        logger.error("Error loading notification state:", error);
      } finally {
        setIsPermissionLoading(false);
        setIsTokenLoading(false);
      }
    }

    loadNotificationState();
  }, [getExpoPushToken]);

  // Kept in sync with permissionStatus so the AppState listener below can
  // compare against the latest value without resubscribing on every change.
  const permissionStatusRef = useRef(permissionStatus);
  useEffect(() => {
    permissionStatusRef.current = permissionStatus;
  }, [permissionStatus]);

  /**
   * Re-check device permission whenever the app returns to the foreground.
   *
   * Covers the case where the user denied the prompt, granted notifications
   * from the OS settings, then came back to the app: without this, the
   * context would keep reporting the stale "denied" status until the next
   * cold start.
   */
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState !== "active") {
        return;
      }

      (async () => {
        try {
          const actualStatus = toPermissionStatus(await Notifications.getPermissionsAsync());

          if (actualStatus !== permissionStatusRef.current) {
            logger.debug(
              `Foreground permission re-check: ${permissionStatusRef.current} -> ${actualStatus}`,
            );
            setPermissionStatusState(actualStatus);
            await setNotificationPermissionStatus(actualStatus);
          }
        } catch (error) {
          logger.error("Error re-checking notification permission on foreground:", error);
        }
      })();
    });

    return () => {
      subscription.remove();
    };
  }, []);

  /**
   * Mark the launch prompt as answered for the festival it was shown for
   */
  const markPromptAsShown = useCallback(async (askedFestivalId: string | null) => {
    setPromptedFestivalIds(await addPromptedFestivalId(askedFestivalId ?? NO_FESTIVAL_ID));
  }, []);

  /**
   * Request notification permission
   */
  const requestPermission = useCallback(
    async (askedFestivalId: string | null = currentFestivalId): Promise<boolean> => {
      try {
        // Mark prompt as shown first
        await markPromptAsShown(askedFestivalId);

        // Request permission
        const { status: existingStatus } = await Notifications.getPermissionsAsync();

        if (existingStatus === "granted") {
          setPermissionStatusState("granted");
          await setNotificationPermissionStatus("granted");
          return true;
        }

        const status = toPermissionStatus(await Notifications.requestPermissionsAsync());
        setPermissionStatusState(status);
        await setNotificationPermissionStatus(status);
        return status === "granted";
      } catch (error) {
        logger.error("Error requesting notification permission:", error);
        setPermissionStatusState("denied");
        await setNotificationPermissionStatus("denied");
        return false;
      }
    },
    [currentFestivalId, markPromptAsShown],
  );

  /**
   * Register for push notifications
   *
   * Gets the Expo push token for use with Novu's Expo push provider.
   * Note: This only obtains the local token - actual registration with Novu
   * happens in the notifications settings screen via API hooks.
   *
   * @returns The Expo push token if successful, null if failed
   */
  const registerForPushNotifications = useCallback(
    async (_userProfile?: {
      email?: string;
      firstName?: string;
      lastName?: string;
      avatar?: string;
    }): Promise<string | null> => {
      // Check actual device permission status (not React state which may be stale)
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== "granted") {
        logger.warn("Cannot register for push notifications without permission");
        return null;
      }

      setIsRegistering(true);

      try {
        // Get Expo push token
        const token = await getExpoPushToken();

        if (!token) {
          return null;
        }

        logger.debug("Expo push token obtained:", {
          tokenPreview: token.substring(0, 30) + "...",
        });

        // Store token locally
        await saveExpoPushToken(token);
        setExpoPushToken(token);

        // Note: Don't set isRegistered here - this function only obtains the local token
        // The actual registration with Novu happens in the notifications settings screen
        // isRegistered should be set after successful Novu registration

        return token;
      } catch (error) {
        logger.error("Error registering for push notifications:", error);
        return null;
      } finally {
        setIsRegistering(false);
      }
    },
    [getExpoPushToken],
  );

  /**
   * Mark as registered with Novu
   * Call this after successful Novu subscriber and token registration
   */
  const markAsRegisteredWithNovu = useCallback(() => {
    setIsRegistered(true);
  }, []);

  /**
   * Clear all notification state
   */
  const clearNotificationState = useCallback(async () => {
    await clearFCMToken(); // Legacy name, clears Expo push token
    setExpoPushToken(null);
    setIsRegistered(false);
  }, []);

  const value: NotificationContextType = {
    // Permission state
    permissionStatus,
    promptedFestivalIds,
    isPermissionLoading,

    // Push token state (Expo Push Token)
    expoPushToken,
    isTokenLoading,

    // Registration state
    isRegistered,
    isRegistering,

    // Actions
    requestPermission,
    markPromptAsShown,
    registerForPushNotifications,
    markAsRegisteredWithNovu,
    clearNotificationState,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

/**
 * Hook to access notification context
 */
export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotificationContext must be used within a NotificationProvider");
  }
  return context;
}

/**
 * Default context for use outside NotificationProvider (e.g., on auth screens)
 */
const defaultContext: NotificationContextType = {
  permissionStatus: "undetermined",
  promptedFestivalIds: [],
  isPermissionLoading: true,
  expoPushToken: null,
  isTokenLoading: true,
  isRegistered: false,
  isRegistering: false,
  requestPermission: async () => false,
  markPromptAsShown: async () => {},
  registerForPushNotifications: async () => null,
  markAsRegisteredWithNovu: () => {},
  clearNotificationState: async () => {},
};

/**
 * Safe hook that returns default values when outside provider
 */
export function useNotificationContextSafe() {
  const context = useContext(NotificationContext);
  return context ?? defaultContext;
}
