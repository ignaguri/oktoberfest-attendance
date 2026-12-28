import { formatDateForDatabase } from "@prostcounter/shared";
import { useFestival } from "@prostcounter/shared/contexts";
import { useUnifiedFeed } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { getFestivalStatus } from "@prostcounter/shared/utils";
import { useQueryClient } from "@tanstack/react-query";
import { isAfter, parseISO, startOfDay } from "date-fns";
import { useFocusEffect, useRouter } from "expo-router";
import { Map } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CrowdReportPrompt, CrowdStatusSummary } from "@/components/crowd";
import { FriendRequestsBanner } from "@/components/friends/friend-requests-banner";
import { GameHomeCard } from "@/components/game/game-home-card";
import { InviteCard } from "@/components/home/invite-card";
import { PersonalProgressCard } from "@/components/home/personal-progress-card";
import { SignupSourceCard } from "@/components/home/signup-source-card";
import { LocationSharingToggle, TentProximityBanner } from "@/components/location";
import { useNotificationAsk } from "@/components/notifications/NotificationAskProvider";
import { FestivalAlertCard } from "@/components/notifications/festival-alert-card";
import { AppHeader } from "@/components/shared/app-header";
import { FestivalStatus } from "@/components/shared/festival-status";
import { UnifiedFeed } from "@/components/shared/unified-feed";
import { HomeSkeleton } from "@/components/skeletons";
import { TutorialTarget } from "@/components/tutorial";
import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { WrappedCTA } from "@/components/wrapped/wrapped-cta";
import { useAuth } from "@/lib/auth/AuthContext";
import { Colors } from "@/lib/constants/colors";
import { filterUnpromptedTents, recordCrowdPrompted } from "@/lib/crowd/prompt-memory";
import {
  useAdaptedAttendanceByDate,
  useAdaptedTents,
  useSyncRefresh,
} from "@/lib/database/adapted-hooks";
import { useIsOnline } from "@/lib/database/offline-provider";
import { isNearBottom } from "@/lib/layout/is-near-bottom";
import { useTabScreenBottomPadding } from "@/lib/layout/use-tab-screen-bottom-padding";
import { useLocationContextSafe } from "@/lib/location";
import { logger } from "@/lib/logger";
import { useQuickAttendance } from "@/lib/quick-attendance";

/**
 * Home screen displaying:
 * - Festival status (countdown/current day/ended)
 * - Map link button (if festival has map URL)
 * - Activity feed showing all user activities
 *
 * Quick attendance is now available via the FAB (Floating Action Button)
 * on all tabs.
 *
 * Features pull-to-refresh to reload all data.
 */
/** Activities per feed page; big enough that scrolling rarely waits on a fetch. */
const FEED_PAGE_SIZE = 15;

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { currentFestival, isLoading: festivalLoading } = useFestival();
  const queryClient = useQueryClient();
  const feed = useUnifiedFeed(currentFestival?.id, FEED_PAGE_SIZE);
  const { hasNextPage, isFetchingNextPage, fetchNextPage, refresh: refreshFeed } = feed;
  const { syncAndRefresh, isSyncing } = useSyncRefresh();
  const isOnline = useIsOnline();
  const { user } = useAuth();
  const userId = user?.id;

  // Determine if festival is currently active (not ended)
  const isFestivalActive = useMemo(() => {
    if (!currentFestival) return false;
    const today = startOfDay(new Date());
    const endDate = startOfDay(parseISO(currentFestival.endDate));
    return !isAfter(today, endDate);
  }, [currentFestival]);

  // Location state (safe hook works outside provider too)
  const { isSharing, nearbyMembers } = useLocationContextSafe();

  // Quick attendance context (for crowd report prompt after save)
  const {
    pendingCrowdReport,
    setPendingCrowdReport,
    showCrowdFab,
    setShowCrowdFab,
    setOnCrowdFabPress,
  } = useQuickAttendance();
  const { ask: askForNotifications } = useNotificationAsk();
  const bottomPadding = useTabScreenBottomPadding({ hasCrowdFab: showCrowdFab });

  // Crowd report prompt state
  const [showCrowdPrompt, setShowCrowdPrompt] = useState(false);
  const [crowdPromptTents, setCrowdPromptTents] = useState<{ id: string; name: string }[]>([]);

  // Today's date for querying attendance, in the festival's timezone like the
  // server's day grouping (recalculated on screen focus to handle midnight rollover)
  const festivalTimezone = currentFestival?.timezone ?? undefined;
  const [today, setToday] = useState(() => formatDateForDatabase(new Date(), festivalTimezone));
  useFocusEffect(
    useCallback(() => {
      setToday(formatDateForDatabase(new Date(), festivalTimezone));
    }, [festivalTimezone]),
  );
  const festivalId = currentFestival?.id || "";

  // Fetch today's attendance to know which tents the user visited (offline-first)
  const { data: todayAttendance } = useAdaptedAttendanceByDate(festivalId, today);

  // Fetch tent data for name lookup (offline-first)
  const { tents: tentGroups } = useAdaptedTents(festivalId);

  // Resolve tent IDs to { id, name } pairs
  const resolveTentNames = useCallback(
    (tentIds: string[]): { id: string; name: string }[] => {
      const allOptions = tentGroups.flatMap((group) => group.options);
      return tentIds
        .map((id) => {
          const option = allOptions.find((opt) => opt.value === id);
          return option ? { id, name: option.label } : null;
        })
        .filter((t): t is { id: string; name: string } => t !== null);
    },
    [tentGroups],
  );

  // Today's visited tents (for the crowd FAB)
  const todayVisitedTents = useMemo(() => {
    const tentIds = todayAttendance?.tentIds ?? [];
    if (tentIds.length === 0) return [];
    return resolveTentNames(tentIds);
  }, [todayAttendance?.tentIds, resolveTentNames]);

  // Handle pending crowd report from QuickAttendanceSheet
  const crowdPromptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set only for a crowd question that follows a logged drink, not for the button
  const shouldAskAfterCrowdPromptRef = useRef(false);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (crowdPromptTimerRef.current) {
        clearTimeout(crowdPromptTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!userId || !pendingCrowdReport || pendingCrowdReport.tentIds.length === 0) return;

    const { tentIds, shouldAskForPush } = pendingCrowdReport;
    // Consume immediately so we don't re-trigger
    setPendingCrowdReport(null);

    // Ask once per tent per day: every drink logged in the same tent used to
    // reopen the prompt, even right after reporting. No cleanup-based cancel:
    // consuming the report above re-runs this effect at once.
    void filterUnpromptedTents(userId, tentIds, today).then((unprompted) => {
      const resolved = resolveTentNames(unprompted);
      if (resolved.length === 0) {
        if (shouldAskForPush) {
          askForNotifications("drink_logged");
        }
        return;
      }
      // Small delay so the quick attendance sheet close animation finishes.
      // Recorded only once the prompt opens, so an unmount during the delay
      // (which clears this timer) does not hide the tent for the rest of the day.
      crowdPromptTimerRef.current = setTimeout(() => {
        crowdPromptTimerRef.current = null;
        void recordCrowdPrompted(
          userId,
          resolved.map((tent) => tent.id),
          today,
        );
        shouldAskAfterCrowdPromptRef.current = shouldAskForPush;
        setCrowdPromptTents(resolved);
        setShowCrowdPrompt(true);
      }, 500);
    });
  }, [
    askForNotifications,
    pendingCrowdReport,
    resolveTentNames,
    setPendingCrowdReport,
    today,
    userId,
  ]);

  // Handle crowd FAB press
  const handleCrowdFabPress = useCallback(() => {
    if (todayVisitedTents.length === 0) return;
    setCrowdPromptTents(todayVisitedTents);
    setShowCrowdPrompt(true);
  }, [todayVisitedTents]);

  // Sync crowd FAB visibility to the shared context (rendered by _layout.tsx)
  const shouldShowCrowdFab = isOnline && isFestivalActive && todayVisitedTents.length > 0;

  useEffect(() => {
    setShowCrowdFab(shouldShowCrowdFab);
    setOnCrowdFabPress(shouldShowCrowdFab ? handleCrowdFabPress : null);
    return () => {
      setShowCrowdFab(false);
      setOnCrowdFabPress(null);
    };
  }, [shouldShowCrowdFab, handleCrowdFabPress, setShowCrowdFab, setOnCrowdFabPress]);

  // Handle crowd prompt close
  const handleCrowdPromptClose = useCallback(() => {
    setShowCrowdPrompt(false);
    setCrowdPromptTents([]);
    if (shouldAskAfterCrowdPromptRef.current) {
      shouldAskAfterCrowdPromptRef.current = false;
      askForNotifications("drink_logged");
    }
  }, [askForNotifications]);

  // Handle pull-to-refresh
  const handleRefresh = useCallback(async () => {
    try {
      // Sync local SQLite from API, then invalidate local query caches
      await syncAndRefresh();
      // The feed keeps its loaded pages in hook state, so reset it rather
      // than invalidating its queries
      await refreshFeed();
      // Also invalidate other API-only queries
      await queryClient.invalidateQueries({ queryKey: ["crowd-status"] });
      await queryClient.invalidateQueries({ queryKey: ["friends", "requests"] });
      await queryClient.invalidateQueries({ queryKey: ["user", "current", "groups"] });
      await queryClient.invalidateQueries({ queryKey: ["groups"] });
    } catch (error) {
      logger.error("Failed to refresh:", error);
    }
  }, [syncAndRefresh, refreshFeed, queryClient]);

  // Load the next feed page as the user nears the end of Home
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (hasNextPage && !isFetchingNextPage && isNearBottom(event.nativeEvent)) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage],
  );

  // Loading state - show skeleton while festival is loading
  if (festivalLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-50" edges={["top"]}>
        <ScrollView className="flex-1">
          <VStack space="md" className="p-4 pb-20">
            <AppHeader />
            <HomeSkeleton />
          </VStack>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-50" edges={["top"]}>
      {/* Tent Proximity Banner - shows at top when near a tent (active festival only) */}
      {isFestivalActive && Platform.OS !== "web" && (
        <TentProximityBanner
          threshold={50}
          hasCheckedIn={(todayAttendance?.tentIds.length ?? 0) > 0}
        />
      )}

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary[500]}
            colors={[Colors.primary[500]]}
          />
        }
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        onScroll={handleScroll}
        scrollEventThrottle={100}
      >
        <VStack space="md" className="p-4">
          {/* App Header with logo and name */}
          <AppHeader />

          {/* Festival Status */}
          <TutorialTarget stepId="festival-status">
            <FestivalStatus />
          </TutorialTarget>

          {/* Personal progress: expanded for solo users, one line for social ones */}
          <PersonalProgressCard />

          {/* Start a crew, for people who drink without one. Else ask how they found the app */}
          <InviteCard fallback={<SignupSourceCard />} />

          {currentFestival && getFestivalStatus(currentFestival) !== "active" && <GameHomeCard />}

          {/* Pending friend requests, answerable without leaving Home */}
          <FriendRequestsBanner />

          {/* Notification nudge before and during the festival */}
          <FestivalAlertCard />

          {/* Wrapped CTA */}
          <WrappedCTA />

          {/* Location Sharing Card (native only, active festival only) */}
          {isFestivalActive && Platform.OS !== "web" && currentFestival?.id && (
            <TutorialTarget stepId="location-sharing">
              <Card size="md" variant="elevated" className="p-3">
                <HStack className="items-center justify-between">
                  <LocationSharingToggle festivalId={currentFestival.id} compact />
                  <Pressable
                    onPress={() => router.push("/map")}
                    className="flex-row items-center gap-2 rounded-lg bg-primary-500 px-3 py-2"
                    accessibilityLabel={t("location.map.openAccessibility")}
                  >
                    <Map size={18} color={Colors.white} />
                    <Text className="text-sm font-medium text-white">
                      {t("location.map.button")}
                    </Text>
                    {isSharing && nearbyMembers.length > 0 && (
                      <View className="ml-1 rounded-full bg-white px-2 py-0.5">
                        <Text className="text-xs font-bold text-primary-600">
                          {nearbyMembers.length}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                </HStack>
              </Card>
            </TutorialTarget>
          )}

          {/* Crowd Status Summary (active festival only) */}
          {isFestivalActive && currentFestival?.id && (
            <CrowdStatusSummary festivalId={currentFestival.id} />
          )}

          {/* Unified Feed (activities + messages interleaved) */}
          <TutorialTarget stepId="unified-feed">
            <UnifiedFeed feed={feed} onRefresh={handleRefresh} />
          </TutorialTarget>
        </VStack>
      </ScrollView>

      {/* Crowd Report Prompt - after attendance save or from FAB */}
      {isFestivalActive && currentFestival?.id && crowdPromptTents.length > 0 && (
        <CrowdReportPrompt
          isOpen={showCrowdPrompt}
          onClose={handleCrowdPromptClose}
          tents={crowdPromptTents}
          festivalId={currentFestival.id}
        />
      )}
    </SafeAreaView>
  );
}
