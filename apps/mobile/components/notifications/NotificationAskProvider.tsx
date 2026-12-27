import { useTrack } from "@prostcounter/shared/analytics/react";
import { useCanShowLaunchPopups, useFestival } from "@prostcounter/shared/contexts";
import { claimLaunchPopupSlot, releaseLaunchPopupSlot } from "@prostcounter/shared/utils";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Linking, Platform } from "react-native";

import { NotificationAskDialog } from "@/components/notifications/NotificationAskDialog";
import { useAuth } from "@/lib/auth/AuthContext";
import { getContextualAskState, recordContextualAskDecline } from "@/lib/auth/secure-storage";
import { logger } from "@/lib/logger";
import { hasAskedThisSession, markAskedThisSession } from "@/lib/notifications/ask-session";
import {
  CONTEXTUAL_ASK_OPEN_DELAY_MS,
  countDeclinesFor,
  type NotificationAskTrigger,
  runContextualAskPrimary,
} from "@/lib/notifications/contextual-ask";
import { useNotificationContextSafe } from "@/lib/notifications/NotificationContext";
import {
  shouldOpenPendingContextualAsk,
  shouldShowContextualAsk,
} from "@/lib/notifications/push-registration-rules";
import { usePushRegistration } from "@/lib/notifications/usePushRegistration";

const SLOT_OWNER = "notification-ask";

type AskFunction = (trigger: NotificationAskTrigger) => void;

// Not React context on purpose: gluestack renders sheets and modals through its
// OverlayProvider, which sits above this provider, so context never reaches the
// day planner, the join-group sheet or the profile modal. The mounted provider
// registers its ask here instead.
let registeredAsk: AskFunction | null = null;

const NOTIFICATION_ASK: { ask: AskFunction } = {
  ask: (trigger) => {
    registeredAsk?.(trigger);
  },
};

/** Works from any component, portals included. A no-op while no provider is mounted. */
export function useNotificationAsk(): { ask: AskFunction } {
  return NOTIFICATION_ASK;
}

async function openDeviceSettings(): Promise<void> {
  if (Platform.OS === "ios") {
    await Linking.openURL("app-settings:");
    return;
  }
  await Linking.openSettings();
}

/**
 * Offers notifications right after a friend request, day plan, group join or
 * logged drink. At most once per app session, never within 7 days of a decline,
 * and not after 3 declines for the same festival (see shouldShowContextualAsk).
 */
export function NotificationAskProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { currentFestival } = useFestival();
  const festivalId = currentFestival?.id ?? null;
  const { permissionStatus, isPermissionLoading, requestPermission, markPromptAsShown } =
    useNotificationContextSafe();
  const { register } = usePushRegistration();
  const track = useTrack();
  const canShowLaunchPopups = useCanShowLaunchPopups();

  const [isOpen, setIsOpen] = useState(false);
  // Kept after close so the copy does not flip during the exit animation.
  const [displayedTrigger, setDisplayedTrigger] =
    useState<NotificationAskTrigger>("friend_request");
  // gluestack calls onClose on every backdrop tap / Android back, even while the
  // dialog is already fading out, so only the first close action may count.
  const isDialogOpenRef = useRef(false);
  // The user and festival the open dialog was shown for. Declines are stored
  // under these, not the current ones, in case either changed meanwhile.
  const askedUserIdRef = useRef<string | null>(null);
  const askedFestivalIdRef = useRef<string | null>(null);
  const openTimerIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ask() runs from mutation callbacks and a timer, after renders it did not see,
  // so it reads current values from this ref instead of closing over stale ones.
  const latestRef = useRef({
    userId,
    festivalId,
    permissionStatus,
    isPermissionLoading,
    canShowLaunchPopups,
  });
  useEffect(() => {
    latestRef.current = {
      userId,
      festivalId,
      permissionStatus,
      isPermissionLoading,
      canShowLaunchPopups,
    };
  });

  useEffect(() => {
    return () => {
      if (openTimerIdRef.current !== null) {
        clearTimeout(openTimerIdRef.current);
      }
      releaseLaunchPopupSlot(SLOT_OWNER);
    };
  }, []);

  const ask = useCallback((trigger: NotificationAskTrigger) => {
    const requestingUserId = latestRef.current.userId;
    if (!requestingUserId || hasAskedThisSession() || openTimerIdRef.current !== null) {
      return;
    }

    getContextualAskState(requestingUserId)
      .then((state) => {
        const latest = latestRef.current;
        const isAllowed = shouldShowContextualAsk({
          permissionStatus: latest.permissionStatus,
          isPermissionLoading: latest.isPermissionLoading,
          isWeb: Platform.OS === "web",
          declineCount: countDeclinesFor(state, latest.festivalId),
          lastDeclinedAt: state.lastDeclinedAt ? new Date(state.lastDeclinedAt) : null,
          hasAskedThisSession: hasAskedThisSession(),
          now: new Date(),
        });
        if (!isAllowed || openTimerIdRef.current !== null) {
          return;
        }

        openTimerIdRef.current = setTimeout(() => {
          openTimerIdRef.current = null;
          const current = latestRef.current;
          // Another popup is showing, the user changed, or permission
          // moved: drop this ask without counting it, the next trigger can try again.
          const shouldOpen = shouldOpenPendingContextualAsk({
            hasAskedThisSession: hasAskedThisSession(),
            canShowLaunchPopups: current.canShowLaunchPopups,
            requestingUserId,
            currentUserId: current.userId,
            permissionStatus: current.permissionStatus,
            isPermissionLoading: current.isPermissionLoading,
          });
          if (!shouldOpen || !claimLaunchPopupSlot(SLOT_OWNER)) {
            return;
          }
          markAskedThisSession();
          isDialogOpenRef.current = true;
          askedUserIdRef.current = requestingUserId;
          askedFestivalIdRef.current = current.festivalId;
          setDisplayedTrigger(trigger);
          setIsOpen(true);
        }, CONTEXTUAL_ASK_OPEN_DELAY_MS);
      })
      .catch((error) => {
        logger.error("[NotificationAsk] Failed to read ask state", error);
      });
  }, []);

  const closeDialog = useCallback(() => {
    isDialogOpenRef.current = false;
    setIsOpen(false);
    releaseLaunchPopupSlot(SLOT_OWNER);
  }, []);

  // The provider sits outside NavigationGuard, so a sign-out or account switch
  // does not unmount it. Drop a dialog that belongs to another user, uncounted.
  useEffect(() => {
    if (isDialogOpenRef.current && askedUserIdRef.current !== userId) {
      closeDialog();
    }
  }, [userId, closeDialog]);

  const recordDecline = useCallback(async () => {
    const askedUserId = askedUserIdRef.current;
    if (!askedUserId) {
      return;
    }
    await recordContextualAskDecline(askedUserId, askedFestivalIdRef.current, new Date());
  }, []);

  const handleNotNow = useCallback(async () => {
    if (!isDialogOpenRef.current) {
      return;
    }
    closeDialog();
    track("prompt_answered", { prompt: "notification_ask", answer: "dismissed" });
    try {
      await Promise.all([recordDecline(), markPromptAsShown(askedFestivalIdRef.current)]);
    } catch (error) {
      logger.error("[NotificationAsk] Failed to record decline", error);
    }
  }, [closeDialog, track, recordDecline, markPromptAsShown]);

  const handlePrimary = useCallback(async () => {
    if (!isDialogOpenRef.current) {
      return;
    }
    closeDialog();
    track("prompt_answered", { prompt: "notification_ask", answer: "accepted" });
    try {
      await runContextualAskPrimary({
        permissionStatus,
        requestPermission: () => requestPermission(askedFestivalIdRef.current),
        register: () => register(),
        openSettings: openDeviceSettings,
        recordDecline,
      });
    } catch (error) {
      logger.error("[NotificationAsk] Failed to enable notifications", error);
    }
  }, [closeDialog, track, permissionStatus, requestPermission, register, recordDecline]);

  useEffect(() => {
    registeredAsk = ask;
    return () => {
      if (registeredAsk === ask) {
        registeredAsk = null;
      }
    };
  }, [ask]);

  return (
    <>
      {children}
      <NotificationAskDialog
        isOpen={isOpen}
        trigger={displayedTrigger}
        permissionStatus={permissionStatus}
        onPrimary={handlePrimary}
        onNotNow={handleNotNow}
      />
    </>
  );
}
