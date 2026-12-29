import { useTrack } from "@prostcounter/shared/analytics/react";
import {
  isFestivalLiveOrUpcoming,
  useCanShowLaunchPopups,
  useFestival,
} from "@prostcounter/shared/contexts";
import { claimLaunchPopupSlot, releaseLaunchPopupSlot } from "@prostcounter/shared/utils";
import { useSegments } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

import { useIsGameScreen } from "@/components/game/use-is-game-screen";
import { NotificationPermissionPrompt } from "@/components/notifications/NotificationPermissionPrompt";
import { useAuth } from "@/lib/auth/AuthContext";
import { logger } from "@/lib/logger";
import { hasAskedThisSession, markAskedThisSession } from "@/lib/notifications/ask-session";
import { shouldShowLaunchPrompt } from "@/lib/notifications/launch-prompt";
import { useNotificationContext } from "@/lib/notifications/NotificationContext";
import { usePushRegistration } from "@/lib/notifications/usePushRegistration";
import { isLinkScreen, readPendingLink } from "@/lib/pending-link";

const SLOT_OWNER = "notification-launch";
/** Lets the app settle after login. */
const PROMPT_DELAY_MS = 1000;

/** Asks for notifications after the first login, then once per new festival. */
export function LaunchPromptHandler() {
  const { isAuthenticated } = useAuth();
  const { currentFestival } = useFestival();
  const {
    promptedFestivalIds,
    permissionStatus,
    isPermissionLoading,
    requestPermission,
    markPromptAsShown,
  } = useNotificationContext();
  const { register } = usePushRegistration();
  const track = useTrack();
  const canShowLaunchPopups = useCanShowLaunchPopups();
  const isGameScreen = useIsGameScreen();
  const isOnLinkScreen = isLinkScreen(useSegments());

  const [isOpen, setIsOpen] = useState(false);
  const [launchFestival, setLaunchFestival] = useState<typeof currentFestival>(null);
  // The prompt's buttons and gluestack can each call onClose again, so only the
  // first answer may count.
  const isOpenRef = useRef(false);
  // Someone who came by a link came for something else. After a group invite
  // they get the "your group" ask instead
  const hasOpenedLinkRef = useRef(false);

  useEffect(() => {
    if (isOnLinkScreen) {
      hasOpenedLinkRef.current = true;
    }
  }, [isOnLinkScreen]);

  const isAllowedOnScreen = isAuthenticated && canShowLaunchPopups && !isGameScreen;
  // A festival picked later in the session waits for the next launch
  if (isAllowedOnScreen && launchFestival === null && currentFestival !== null) {
    setLaunchFestival(currentFestival);
  }
  const launchFestivalId = launchFestival?.id ?? null;
  const shouldShow =
    isAllowedOnScreen &&
    shouldShowLaunchPrompt({
      isAuthenticated,
      isWeb: Platform.OS === "web",
      isPermissionLoading,
      permissionStatus,
      promptedFestivalIds,
      festivalId: launchFestivalId,
      isFestivalLiveOrUpcoming: launchFestival !== null && isFestivalLiveOrUpcoming(launchFestival),
      hasAskedThisSession: hasAskedThisSession(),
    });

  useEffect(() => {
    if (!shouldShow) {
      return;
    }

    let isCancelled = false;
    const openUnlessLinked = async () => {
      const pendingLink = await readPendingLink();
      if (isCancelled || pendingLink || hasOpenedLinkRef.current || hasAskedThisSession()) {
        return;
      }
      if (claimLaunchPopupSlot(SLOT_OWNER)) {
        isOpenRef.current = true;
        setIsOpen(true);
      }
    };
    const timerId = setTimeout(openUnlessLinked, PROMPT_DELAY_MS);

    return () => {
      isCancelled = true;
      clearTimeout(timerId);
    };
  }, [shouldShow]);

  const closeWithAnswer = (answer: "accepted" | "dismissed"): boolean => {
    if (!isOpenRef.current) {
      return false;
    }
    isOpenRef.current = false;
    setIsOpen(false);
    releaseLaunchPopupSlot(SLOT_OWNER);
    markAskedThisSession();
    track("prompt_answered", { prompt: "notification_launch", answer });
    return true;
  };

  const handleEnable = async () => {
    if (!closeWithAnswer("accepted")) {
      return;
    }
    const isGranted = await requestPermission(launchFestivalId);
    if (isGranted) {
      await register();
    }
  };

  const handleDismiss = async () => {
    if (!closeWithAnswer("dismissed")) {
      return;
    }
    try {
      await markPromptAsShown(launchFestivalId);
    } catch (error) {
      logger.error("[LaunchPrompt] Failed to store the answer", error);
    }
  };

  return (
    <NotificationPermissionPrompt
      isOpen={isOpen && isAllowedOnScreen}
      onClose={handleDismiss}
      onEnable={handleEnable}
    />
  );
}
