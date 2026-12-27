import type { LocationSessionMember, NearbyTent } from "@prostcounter/shared";
import { useFestival } from "@prostcounter/shared/contexts";
import { useApiClient, useQuery } from "@prostcounter/shared/data";
import { useTentCrowdStatus } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import type { CrowdLevel, GetNearbyTentsResponse } from "@prostcounter/shared/schemas";
import { getFestivalStatus } from "@prostcounter/shared/utils";
import { cn } from "@prostcounter/ui";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  Beer,
  ChevronsDownUp,
  ChevronsUpDown,
  ExternalLink,
  Map,
  MapPin,
  RefreshCw,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CrowdLevelBadge } from "@/components/crowd/crowd-level-badge";
import { FriendMap } from "@/components/location/FriendMap";
import { LocationSharingToggle } from "@/components/location/LocationSharingToggle";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Colors, IconColors } from "@/lib/constants/colors";
import { getAvatarUrl } from "@/lib/image-urls";
import { useLocationContext } from "@/lib/location";
import { logger } from "@/lib/logger";
import { useQuickAttendance } from "@/lib/quick-attendance";

// The API's largest radius. Around the festival's own coordinates it covers the
// whole Wiesn.
const FESTIVAL_TENTS_RADIUS_METERS = 2000;

/**
 * The tent a feed link opened the map for. Nearby tents only cover 1km around
 * the viewer, so a tent further away, or any tent with location off, is looked
 * up around the festival's coordinates instead. Its distance is then measured
 * from the festival, not the viewer, which `isNearby` flags.
 */
function useFocusTent(
  tentId: string | undefined,
  nearbyTents: NearbyTent[],
  festival: { id: string; latitude: number | null; longitude: number | null } | null | undefined,
): { tent: NearbyTent | null; isNearby: boolean } {
  const apiClient = useApiClient();
  const nearbyTent = tentId ? nearbyTents.find((tent) => tent.tentId === tentId) : undefined;
  const hasFestivalCoordinates = festival?.latitude != null && festival?.longitude != null;

  const festivalTents = useQuery<GetNearbyTentsResponse>(
    ["tents", "around-festival", festival?.id ?? ""],
    () =>
      apiClient.tents.getNearby({
        latitude: festival!.latitude!,
        longitude: festival!.longitude!,
        radiusMeters: FESTIVAL_TENTS_RADIUS_METERS,
        festivalId: festival!.id,
      }),
    {
      enabled: !!tentId && !nearbyTent && hasFestivalCoordinates,
      staleTime: 60 * 60 * 1000, // Tent coordinates do not move
    },
  );

  if (nearbyTent) {
    return { tent: nearbyTent, isNearby: true };
  }
  const tent = festivalTents.data?.tents.find((candidate) => candidate.tentId === tentId);
  return { tent: tent ?? null, isNearby: false };
}

/**
 * Full-screen map page with map, sharing controls, and nearby members list
 * Converted from LocationMapModal to fix z-index issues with global alerts
 */
export default function MapScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  // Set when opened from a feed item about a tent
  const { tentId: tentIdParam } = useLocalSearchParams<{ tentId?: string }>();
  const insets = useSafeAreaInsets();
  const { currentFestival } = useFestival();
  const { openSheet } = useQuickAttendance();
  const {
    nearbyMembers,
    nearbyTents,
    isNearbyLoading,
    refreshNearby,
    isSharing,
    startLocalTracking,
    stopLocalTracking,
  } = useLocationContext();

  const [selectedTab, setSelectedTab] = useState<"friends" | "tents">("friends");
  const [selectedTent, setSelectedTent] = useState<NearbyTent | null>(null);
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const hasInitializedRef = useRef(false);
  const hasAppliedTentParamRef = useRef(false);
  const { tent: focusTent, isNearby: isFocusTentNearby } = useFocusTent(
    tentIdParam,
    nearbyTents,
    currentFestival,
  );

  // refreshNearby must stay in the deps. Its identity changes with the current
  // location, and pinning the mount-time copy captures a null location, so every
  // tap hit its `if (!loc) return` guard and silently did nothing.
  const handleRefresh = useCallback(() => {
    if (currentFestival?.id) {
      refreshNearby(currentFestival.id);
    }
  }, [currentFestival?.id, refreshNearby]);

  const toggleMapExpanded = useCallback(() => {
    setIsMapExpanded((expanded) => !expanded);
  }, []);

  // Start local tracking when screen mounts (only if not already sharing)
  useEffect(() => {
    if (!currentFestival?.id) return;

    if (!isSharing && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      startLocalTracking(currentFestival.id);
    }

    return () => {
      hasInitializedRef.current = false;
      if (!isSharing) {
        stopLocalTracking();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSharing, currentFestival?.id]);

  // Select a tent (from list or map)
  const handleTentSelect = useCallback((tent: NearbyTent) => {
    setSelectedTent(tent);
    setSelectedTab("tents"); // Switch to tents tab to show selection
  }, []);

  // Preselect the tent from the route once it has been found
  useEffect(() => {
    if (!focusTent || hasAppliedTentParamRef.current) return;
    hasAppliedTentParamRef.current = true;
    handleTentSelect(focusTent);
  }, [focusTent, handleTentSelect]);

  // The tent the screen was opened for goes first, where its Check In button is
  // visible. It is listed even when out of range.
  const listedTents = useMemo(
    () =>
      focusTent
        ? [focusTent, ...nearbyTents.filter((tent) => tent.tentId !== focusTent.tentId)]
        : nearbyTents,
    [focusTent, nearbyTents],
  );

  // Check in at selected tent - closes map and opens quick attendance sheet
  const handleCheckIn = useCallback(() => {
    if (selectedTent) {
      router.back();
      setTimeout(() => {
        openSheet({
          tentId: selectedTent.tentId,
          tentName: selectedTent.tentName,
        });
      }, 150);
    }
  }, [selectedTent, router, openSheet]);

  const handleMarkerPress = useCallback(
    (type: "friend" | "tent", id: string) => {
      if (type === "tent") {
        const tent = listedTents.find((t) => t.tentId === id);
        if (tent) {
          handleTentSelect(tent);
        }
      } else {
        setSelectedTab("friends");
      }
    },
    [listedTents, handleTentSelect],
  );

  if (!currentFestival?.id) {
    return null;
  }

  const isFestivalActive = getFestivalStatus(currentFestival) === "active";

  return (
    <>
      {/* Refresh button in the header. Declared here rather than via
          navigation.setOptions so the screen never reads navigation context. */}
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={handleRefresh}
              disabled={isNearbyLoading}
              className="p-2"
              accessibilityLabel={t("common.actions.retry")}
            >
              <RefreshCw
                size={22}
                color={isNearbyLoading ? Colors.neutral[400] : IconColors.white}
              />
            </Pressable>
          ),
        }}
      />
      <ScrollView
        className="flex-1 bg-background-50"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 16,
        }}
      >
        {/* Map */}
        <Box
          className={cn(
            "mx-3 mb-2 mt-3 overflow-hidden rounded-2xl",
            isMapExpanded ? "h-[65vh]" : "h-[250px]",
          )}
        >
          <FriendMap
            showFriends
            showTents
            searchRadius={1000}
            selectedTentId={selectedTent?.tentId}
            focusTent={focusTent}
            onMarkerPress={handleMarkerPress}
          />
          <Pressable
            onPress={toggleMapExpanded}
            // Top-left: react-native-maps draws its own locate and 3D controls in the
            // top-right corner, and they render above this overlay.
            className="absolute left-2 top-2 rounded-full bg-white/90 p-2 active:opacity-70"
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t(isMapExpanded ? "location.map.collapse" : "location.map.expand")}
            accessibilityHint={t(
              isMapExpanded ? "location.map.collapseHint" : "location.map.expandHint",
            )}
          >
            {isMapExpanded ? (
              <ChevronsDownUp size={18} color={IconColors.primary} />
            ) : (
              <ChevronsUpDown size={18} color={IconColors.primary} />
            )}
          </Pressable>
        </Box>

        {/* External festival map link */}
        {currentFestival.mapUrl && (
          <Pressable
            onPress={async () => {
              try {
                await WebBrowser.openBrowserAsync(currentFestival.mapUrl!);
              } catch (error) {
                logger.error("Failed to open map URL:", error);
              }
            }}
            className="mx-3 flex-row items-center gap-2 self-start px-1 py-2 active:opacity-70"
            hitSlop={5}
            accessibilityRole="link"
            accessibilityLabel={t("location.map.officialMap")}
            accessibilityHint={t("location.map.officialMapHint")}
          >
            <Map size={16} color={IconColors.primary} />
            <Text className="font-medium text-primary-600">{t("location.map.officialMap")}</Text>
            <ExternalLink size={14} color={IconColors.primary} />
          </Pressable>
        )}

        {/* Sharing toggle - global alerts work normally here */}
        <Box className="px-3 py-1">
          <LocationSharingToggle festivalId={currentFestival.id} />
        </Box>

        {/* Tabs */}
        <HStack className="px-3 py-1" space="sm">
          <Pressable
            onPress={() => setSelectedTab("friends")}
            className={cn(
              "flex-1 rounded-lg py-2",
              selectedTab === "friends" ? "bg-primary-500" : "bg-background-100",
            )}
          >
            <Text
              className={cn(
                "text-center font-medium",
                selectedTab === "friends" ? "text-white" : "text-typography-600",
              )}
            >
              {t("location.tabs.friends")} ({nearbyMembers.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedTab("tents")}
            className={cn(
              "flex-1 rounded-lg py-2",
              selectedTab === "tents" ? "bg-primary-500" : "bg-background-100",
            )}
          >
            <Text
              className={cn(
                "text-center font-medium",
                selectedTab === "tents" ? "text-white" : "text-typography-600",
              )}
            >
              {t("location.tabs.tents")} ({listedTents.length})
            </Text>
          </Pressable>
        </HStack>

        {/* List */}
        <Box className="px-3">
          {selectedTab === "friends" ? (
            <NearbyFriendsList members={nearbyMembers} />
          ) : (
            <NearbyTentsList
              tents={listedTents}
              unknownDistanceTentId={isFocusTentNearby ? undefined : focusTent?.tentId}
              selectedTentId={selectedTent?.tentId ?? null}
              onTentSelect={handleTentSelect}
              onCheckIn={isFestivalActive ? handleCheckIn : undefined}
              festivalId={currentFestival.id}
            />
          )}
        </Box>
      </ScrollView>
    </>
  );
}

function NearbyFriendsList({ members }: { members: LocationSessionMember[] }) {
  const { t } = useTranslation();

  if (members.length === 0) {
    return (
      <Box className="items-center p-8">
        <MapPin size={40} color={Colors.neutral[400]} />
        <Text className="mt-4 text-center text-typography-500">
          {t("location.noFriendsNearby")}
        </Text>
      </Box>
    );
  }

  return (
    <VStack space="xs" className="px-3">
      {members.map((member) => (
        <Card key={member.userId} size="sm" variant="outline" className="p-2">
          <HStack space="sm" className="items-center">
            <Avatar size="sm">
              {member.avatarUrl && <AvatarImage source={{ uri: getAvatarUrl(member.avatarUrl) }} />}
              <AvatarFallbackText>{member.username || member.fullName || "?"}</AvatarFallbackText>
            </Avatar>
            <VStack className="flex-1">
              <Text className="font-medium text-typography-900">
                {member.fullName || member.username}
              </Text>
              {member.groupNames.length > 0 && (
                <Text className="text-sm text-typography-500">{member.groupNames.join(", ")}</Text>
              )}
            </VStack>
            {member.distance !== null && (
              <Text className="text-sm text-typography-500">{Math.round(member.distance)}m</Text>
            )}
          </HStack>
        </Card>
      ))}
    </VStack>
  );
}

interface NearbyTentsListProps {
  tents: NearbyTent[];
  selectedTentId: string | null;
  onTentSelect: (tent: NearbyTent) => void;
  /** Left out when no drinks can be logged, which hides the button */
  onCheckIn?: () => void;
  festivalId: string;
  /** A tent whose distance is not from the viewer, so none is shown */
  unknownDistanceTentId?: string;
}

function NearbyTentsList({
  tents,
  selectedTentId,
  onTentSelect,
  onCheckIn,
  festivalId,
  unknownDistanceTentId,
}: NearbyTentsListProps) {
  const { t } = useTranslation();
  const { crowdStatuses } = useTentCrowdStatus(festivalId);

  const crowdLevels = useMemo(() => {
    const levels = new globalThis.Map<string, CrowdLevel>(); // `Map` is the lucide icon here
    for (const status of crowdStatuses) {
      if (status.reportCount > 0 && status.crowdLevel) {
        levels.set(status.tentId, status.crowdLevel as CrowdLevel);
      }
    }
    return levels;
  }, [crowdStatuses]);

  if (tents.length === 0) {
    return (
      <Box className="items-center p-8">
        <Beer size={40} color={Colors.neutral[400]} />
        <Text className="mt-4 text-center text-typography-500">{t("location.noTentsNearby")}</Text>
      </Box>
    );
  }

  return (
    <VStack space="xs">
      {tents.map((tent) => {
        const isSelected = tent.tentId === selectedTentId;
        return (
          <Pressable
            key={tent.tentId}
            onPress={() => onTentSelect(tent)}
            className="mb-1 active:opacity-70"
          >
            <Card
              size="sm"
              variant="outline"
              className="p-2"
              style={isSelected ? { borderColor: Colors.primary[500], borderWidth: 2 } : undefined}
            >
              <HStack space="sm" className="items-center">
                <Box
                  className="rounded-full p-1.5"
                  style={{
                    backgroundColor:
                      tent.category === "large"
                        ? `${Colors.primary[500]}20`
                        : tent.category === "old"
                          ? `${Colors.amber[600]}20`
                          : `${Colors.amber[400]}20`,
                  }}
                >
                  <Beer
                    size={16}
                    color={
                      tent.category === "large"
                        ? Colors.primary[500]
                        : tent.category === "old"
                          ? Colors.amber[600]
                          : Colors.amber[400]
                    }
                  />
                </Box>
                <VStack className="flex-1">
                  <Text className="font-medium text-typography-900">{tent.tentName}</Text>
                  <HStack space="sm" className="items-center">
                    <Text className="text-sm capitalize text-typography-500">
                      {tent.category || "tent"}
                    </Text>
                    <CrowdLevelBadge crowdLevel={crowdLevels.get(tent.tentId) ?? null} compact />
                  </HStack>
                </VStack>
                {isSelected && onCheckIn ? (
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      onCheckIn();
                    }}
                    className="rounded-lg bg-primary-500 px-3 py-1.5 active:bg-primary-600"
                    accessibilityLabel={t("location.checkInAt", {
                      tent: tent.tentName,
                    })}
                  >
                    <Text className="text-xs font-semibold text-white">
                      {t("location.checkIn")}
                    </Text>
                  </Pressable>
                ) : (
                  <VStack className="items-end">
                    {tent.tentId !== unknownDistanceTentId && (
                      <Text className="text-sm font-medium text-typography-700">
                        {Math.round(tent.distanceMeters)}m
                      </Text>
                    )}
                    {tent.beerPrice && (
                      <Text className="text-xs text-typography-500">
                        {"\u20AC"}
                        {tent.beerPrice.toFixed(2)}
                      </Text>
                    )}
                  </VStack>
                )}
              </HStack>
            </Card>
          </Pressable>
        );
      })}
    </VStack>
  );
}
