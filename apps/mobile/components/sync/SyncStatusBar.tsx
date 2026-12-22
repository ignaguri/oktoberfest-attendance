/**
 * SyncStatusBar Component
 *
 * A persistent banner showing sync state:
 * - Syncing: Shows the filling mug with "Syncing..."
 * - Error: Shows error icon with tap to retry
 * - Offline: Shows offline indicator
 * - Pending: Shows pending count badge
 */

import { useTranslation } from "@prostcounter/shared/i18n";
import { cn } from "@prostcounter/ui";
import { AlertCircle, CheckCircle, Cloud, CloudOff, RefreshCw } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useIsGameScreen } from "@/components/game/use-is-game-screen";
import { HStack } from "@/components/ui/hstack";
import { MugLoader } from "@/components/ui/mug-loader";
import { Text } from "@/components/ui/text";
import { Colors, IconColors } from "@/lib/constants/colors";
import { useOfflineSafe } from "@/lib/database/offline-provider";
import { fabBottomOffset, nativeTabBarHeight } from "@/lib/layout/tab-bar-layout";

interface SyncStatusBarProps {
  /** Callback when user taps on errors to see details */
  onViewErrors?: () => void;
  /** Whether to show the bar even when idle with no issues */
  alwaysShow?: boolean;
}

export function SyncStatusBar({ onViewErrors, alwaysShow = false }: SyncStatusBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isReady, isOnline, syncStatus, syncTrigger, pendingCount, lastSyncResult, error, sync } =
    useOfflineSafe();

  const [isRetrying, setIsRetrying] = useState(false);
  const isGameScreen = useIsGameScreen();

  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    try {
      await sync();
    } finally {
      setIsRetrying(false);
    }
  }, [sync]);

  // Don't render over the game, or if offline provider not available
  if (isGameScreen || (!isReady && !alwaysShow)) {
    return null;
  }

  // Determine what to show. Manual syncs (pull-to-refresh) already show the
  // RefreshControl spinner, so the bar stays quiet for those to avoid two
  // indicators for a single sync. Retries started from this bar still count.
  const isSyncing = (syncStatus === "syncing" && syncTrigger === "auto") || isRetrying;
  const hasError = syncStatus === "error" || (lastSyncResult?.failed ?? 0) > 0;
  const isOffline = !isOnline || syncStatus === "offline";
  const hasPending = pendingCount > 0;

  // Don't render if everything is fine and not forced to show
  if (!alwaysShow && !isSyncing && !hasError && !isOffline && !hasPending) {
    return null;
  }

  // Determine status icon and colors
  let icon;
  let statusText;
  let bgColor = "bg-background-50";
  let textColor = "text-typography-500";
  let borderColor = "border border-background-200";

  if (isSyncing) {
    // 32pt mug hanging 6pt into the vertical padding: its art is ~27pt tall, so
    // it fits inside the border and the pill stays as tall as it was with the
    // 20pt spinner.
    icon = <MugLoader size={32} className="-mx-[5px] -my-[6px]" />;
    statusText = t("sync.status.syncing");
    bgColor = "bg-primary-50";
    textColor = "text-primary-700";
    borderColor = "border border-primary-200";
  } else if (isOffline) {
    icon = <CloudOff size={16} color={IconColors.muted} />;
    statusText = t("sync.status.offline");
    bgColor = "bg-background-100";
    textColor = "text-typography-500";
    borderColor = "border border-background-300";
  } else if (hasError) {
    icon = <AlertCircle size={16} color={IconColors.error} />;
    statusText = error || t("sync.status.error");
    bgColor = "bg-error-50";
    textColor = "text-error-700";
    borderColor = "border border-error-200";
  } else if (hasPending) {
    icon = <Cloud size={16} color={Colors.primary[500]} />;
    statusText = t("sync.status.pending", {
      count: pendingCount,
    });
    bgColor = "bg-primary-50";
    textColor = "text-primary-700";
    borderColor = "border border-primary-200";
  } else {
    icon = <CheckCircle size={16} color={IconColors.success} />;
    statusText = t("sync.status.synced");
    bgColor = "bg-success-50";
    textColor = "text-success-700";
    borderColor = "border border-success-200";
  }

  // Stay inert while a sync runs. Retrying mid-sync would flash a second
  // progress indicator next to the one already showing, and the retry itself
  // bounces off the provider's in-flight guard anyway.
  const isSyncInFlight = syncStatus === "syncing" || isRetrying;
  const isInteractive = (hasError || hasPending) && !isSyncInFlight;

  const content = (
    <HStack
      space="sm"
      className={cn(
        "items-center justify-center rounded-full px-4 py-2 shadow-sm",
        bgColor,
        borderColor,
      )}
    >
      {icon}
      <Text className={cn("text-xs", textColor)} numberOfLines={1}>
        {statusText}
      </Text>
      {isInteractive && !isSyncing && <RefreshCw size={14} color={IconColors.muted} />}
    </HStack>
  );

  // Floats above the screen so appearing/disappearing never reflows page content.
  // Sits just above the tab bar, on the same baseline as the FAB group, which
  // keeps it clear of every screen's header and content. Screens outside the tab
  // navigator have no tab bar, so there it simply floats a little higher.
  //
  // When there is something to tap, box-none passes touches through everywhere
  // except the pill; otherwise the whole overlay is inert, so the pill doesn't
  // swallow taps meant for the screen underneath it.
  const bottomOffset = fabBottomOffset({
    tabBarHeight: nativeTabBarHeight(Platform.OS, insets.right),
    insetBottom: insets.bottom,
  });

  return (
    <View
      pointerEvents={isInteractive ? "box-none" : "none"}
      style={{ bottom: bottomOffset, paddingRight: insets.right }}
      className="absolute left-0 right-0 z-50 items-center"
    >
      {isInteractive ? (
        <Pressable
          onPress={hasError ? (onViewErrors ?? handleRetry) : handleRetry}
          accessibilityRole="button"
          accessibilityLabel={hasError ? t("sync.tapToRetry") : t("sync.tapToSync")}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
    </View>
  );
}
