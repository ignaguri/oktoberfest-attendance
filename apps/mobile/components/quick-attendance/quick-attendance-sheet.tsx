import { formatDateForDatabase } from "@prostcounter/shared";
import { useSheetTracking } from "@prostcounter/shared/analytics/react";
import { isFestivalLiveOrUpcoming, useFestival } from "@prostcounter/shared/contexts";
import { useTipCalculation } from "@prostcounter/shared/hooks";

import { useDrinkPrice } from "@/hooks/useDrinkPrice";
import { useTranslation } from "@prostcounter/shared/i18n";
import type { DrinkType } from "@prostcounter/shared/schemas";
import { getCurrentTentId } from "@prostcounter/shared/utils";
import { cn } from "@prostcounter/ui";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import {
  Beer,
  BeerOff,
  Camera,
  Check,
  ChevronDown,
  CupSoda,
  Minus,
  Wine,
  X,
} from "lucide-react-native";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, View } from "react-native";

import { RadlerIcon } from "@/components/icons/radler-icon";
import { type ImageSource, ImageSourcePicker } from "@/components/image-source-picker";
import { useNotificationAsk } from "@/components/notifications/NotificationAskProvider";
import { PhotoTagRow } from "@/components/photo-tags/photo-tag-row";
import { TentSelectorSheet } from "@/components/tent-selector/tent-selector-sheet";
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
} from "@/components/ui/actionsheet";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { VStack } from "@/components/ui/vstack";
import { deriveQuickSaveActions } from "@/lib/attendance/quick-save-actions";
import { type PendingPhoto, useBeerPictureUpload } from "@/hooks/useBeerPictureUpload";
import {
  TentAlreadyCurrentVisitError,
  useOfflineLogTentVisit,
  useOfflineUpdateAttendance,
} from "@/hooks/useOfflineAttendance";
import { useOfflineLogConsumption } from "@/hooks/useOfflineConsumption";
import { useAuth } from "@/lib/auth/AuthContext";
import { BackgroundColors, Colors, DrinkTypeColors, IconColors } from "@/lib/constants/colors";
import {
  useAdaptedAttendanceByDate,
  useAdaptedConsumptionsByDate,
  useAdaptedTents,
} from "@/lib/database/adapted-hooks";
import { OfflineContext, triggerBackgroundPush } from "@/lib/database/offline-provider";
import { enqueuePendingPhotosForAttendance } from "@/lib/database/photo-queue";
import { invalidateAllLocalQueries } from "@/lib/database/query-keys";
import { logger } from "@/lib/logger";
import { useQuickAttendance } from "@/lib/quick-attendance";

interface QuickAttendanceSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** Tent ID to preselect (from map or proximity banner) */
  preselectedTentId?: string;
  /** Tent name for immediate display before data loads */
  preselectedTentName?: string;
}

/**
 * Visible drink types for the quick attendance picker
 */
const DRINK_TYPES: DrinkType[] = ["beer", "radler", "alcohol_free", "wine", "soft_drink"];

/**
 * Get the icon component for a drink type
 */
function DrinkIcon({
  type,
  size,
  color,
  backgroundColor,
}: {
  type: DrinkType;
  size: number;
  color: string;
  backgroundColor?: string;
}) {
  switch (type) {
    case "beer":
      return <Beer size={size} color={color} />;
    case "radler":
      return <RadlerIcon size={size} color={color} backgroundColor={backgroundColor} />;
    case "wine":
      return <Wine size={size} color={color} />;
    case "soft_drink":
      return <CupSoda size={size} color={color} />;
    case "alcohol_free":
      return <BeerOff size={size} color={color} />;
    default:
      return <Beer size={size} color={color} />;
  }
}

/**
 * Get the color for a drink type
 */
function getDrinkColor(type: DrinkType): string {
  switch (type) {
    case "beer":
      return DrinkTypeColors.beer;
    case "radler":
      return DrinkTypeColors.radler;
    case "wine":
      return DrinkTypeColors.wine;
    case "soft_drink":
      return DrinkTypeColors.soft_drink;
    case "alcohol_free":
      return DrinkTypeColors.alcohol_free;
    default:
      return IconColors.default;
  }
}

/**
 * Quick Attendance ActionSheet for fast drink logging
 *
 * Features:
 * - Single row of drink type icons with count badges
 * - Single-selection toggle behavior (tap to select/deselect)
 * - Tent selector (preselects last selected tent)
 * - Photo upload section
 * - Save button to commit the +1 drink
 */
export function QuickAttendanceSheet({
  isOpen,
  onClose,
  preselectedTentId,
  preselectedTentName,
}: QuickAttendanceSheetProps) {
  const { t } = useTranslation();
  const { calculatePricePaid } = useTipCalculation();
  const { getDrinkPriceCents } = useDrinkPrice();
  const toast = useToast();
  const { currentFestival } = useFestival();
  const festivalId = currentFestival?.id;
  const { setPendingCrowdReport } = useQuickAttendance();
  const { ask: askForNotifications } = useNotificationAsk();
  const { markSubmitted } = useSheetTracking("quick_attendance", isOpen);

  // Get today's date in the festival's timezone, which is how the server groups
  // visits into days (recalculated each time sheet opens to handle midnight rollover)
  const festivalTimezone = currentFestival?.timezone ?? undefined;
  const [today, setToday] = useState(() => formatDateForDatabase(new Date(), festivalTimezone));
  useEffect(() => {
    if (isOpen) {
      setToday(formatDateForDatabase(new Date(), festivalTimezone));
    }
  }, [isOpen, festivalTimezone]);

  // Fetch today's attendance (offline-first, for tent preselection)
  const { data: attendance, refetch: refetchAttendance } = useAdaptedAttendanceByDate(
    festivalId,
    today,
  );

  // Fetch today's consumptions (local-first from SQLite)
  const { data: consumptionsData } = useAdaptedConsumptionsByDate(festivalId, today);

  // Fetch tents for name lookup (offline-first)
  const { tents: tentGroups } = useAdaptedTents(festivalId);

  // Mutations (local-first)
  const offlineContext = useContext(OfflineContext);
  const queryClient = useQueryClient();
  const logConsumption = useOfflineLogConsumption();
  const updateAttendance = useOfflineUpdateAttendance();
  const logTentVisit = useOfflineLogTentVisit();

  const { user } = useAuth();

  // Photo upload hook (picking only; uploads run via the sync queue)
  const { pickImages, isPicking } = useBeerPictureUpload();

  // Local state
  const [selectedDrinkType, setSelectedDrinkType] = useState<DrinkType | null>(null);
  const [selectedTentId, setSelectedTentId] = useState<string | undefined>();
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [taggedUserIds, setTaggedUserIds] = useState<string[]>([]);
  const [isTentSheetOpen, setIsTentSheetOpen] = useState(false);
  const [isSourcePickerOpen, setIsSourcePickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Calculate drink counts by type (original counts)
  const drinkCounts = useMemo(() => {
    const counts: Record<DrinkType, number> = {
      beer: 0,
      radler: 0,
      wine: 0,
      soft_drink: 0,
      alcohol_free: 0,
      other: 0,
    };
    const consumptions = consumptionsData || [];
    for (const c of consumptions) {
      if (counts[c.drinkType] !== undefined) {
        counts[c.drinkType]++;
      }
    }
    return counts;
  }, [consumptionsData]);

  // Get selected tent name for display
  const selectedTentName = useMemo(() => {
    if (!selectedTentId) return null;
    // First try to find in tent groups
    if (tentGroups) {
      for (const group of tentGroups) {
        const tent = group.options.find((t) => t.value === selectedTentId);
        if (tent) return tent.label;
      }
    }
    // Fall back to preselectedTentName (from map) if tent data not loaded yet
    if (selectedTentId === preselectedTentId && preselectedTentName) {
      return preselectedTentName;
    }
    return null;
  }, [selectedTentId, tentGroups, preselectedTentId, preselectedTentName]);

  // Get selected drink type label with plural support
  // Don't show +1 while saving to avoid double-counting after refetch
  const selectedDrinkLabel = useMemo(() => {
    if (!selectedDrinkType || isSaving) return null;
    const count = (drinkCounts[selectedDrinkType] || 0) + 1;
    const drinkName = t(`attendance.drinkTypes.${selectedDrinkType}`, {
      count,
    });
    return `${count} ${drinkName}`;
  }, [selectedDrinkType, drinkCounts, isSaving, t]);

  // The tent the user is in: their latest visit today. Not tentIds[0], which is
  // the first tent of the day, nor its last entry, which a revisit leaves
  // pointing at a tent already left.
  const currentTentId = useMemo(
    () => getCurrentTentId(attendance?.tentVisits ?? []),
    [attendance?.tentVisits],
  );

  /*
   * Reset state when the sheet opens, preselecting the tent from the prop or from
   * today's latest visit.
   *
   * Latched on the closed -> open transition, and the preselect is read through a
   * ref. With currentTentId in the dependency array this re-ran whenever today's
   * visits changed while the sheet was open: a background sync landing mid-edit
   * cleared the drink and the chosen photos, so the user's selections vanished and
   * Save went disabled with no explanation. It also fired during a save, since the
   * write invalidates and the refetch resolves while the sheet is still open,
   * making the photo thumbnails disappear behind the spinner.
   */
  const preselectRef = useRef<string | undefined>(undefined);
  preselectRef.current = preselectedTentId || currentTentId;
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setSelectedDrinkType(null);
      setPendingPhotos([]);
      setTaggedUserIds([]);
      // Prioritize: 1) preselectedTentId from map/banner, 2) today's attendance tent
      setSelectedTentId(preselectRef.current);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  // Handle drink type selection (toggle behavior)
  const handleDrinkTypeSelect = useCallback((type: DrinkType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDrinkType((prev) => (prev === type ? null : type));
  }, []);

  // Handle tent selection
  const handleTentSelect = useCallback((tentId: string) => {
    setSelectedTentId(tentId);
  }, []);

  // Handle image source selection
  const handleSourceSelect = useCallback(
    async (source: ImageSource) => {
      const newPhotos = await pickImages(source);
      if (newPhotos?.length) {
        setPendingPhotos((prev) => [...prev, ...newPhotos]);
      }
    },
    [pickImages],
  );

  // Handle remove pending photo
  const handleRemovePendingPhoto = useCallback(
    (photoId: string) => {
      const remaining = pendingPhotos.filter((p) => p.id !== photoId);
      setPendingPhotos(remaining);
      if (remaining.length === 0) {
        setTaggedUserIds([]);
      }
    },
    [pendingPhotos],
  );

  // What this save should do. Derived in lib/attendance/quick-save-actions so the
  // combinations are covered by a table test - the mobile vitest config cannot
  // reach a .tsx file, and this is where both of the day-wiping bugs lived.
  const saveActions = useMemo(
    () =>
      deriveQuickSaveActions({
        selectedDrinkType,
        pendingPhotoCount: pendingPhotos.length,
        selectedTentId,
        currentTentId,
      }),
    [selectedDrinkType, pendingPhotos.length, selectedTentId, currentTentId],
  );
  const hasChanges = saveActions.hasChanges;

  // Handle save
  const handleSave = useCallback(async () => {
    if (!festivalId) return;

    if (!saveActions.hasChanges) return;

    setIsSaving(true);

    try {
      // Moving tent is a new visit appended to the day, not a new set of tents for
      // it. Sending the tent through `tents` below would reconcile the day to just
      // this one and delete every earlier visit, on the phone and on the server.
      if (saveActions.shouldLogVisit && selectedTentId) {
        try {
          await logTentVisit.mutateAsync({
            festivalId,
            date: today,
            tentId: selectedTentId,
          });
        } catch (error) {
          // Already the day's latest visit, so there is nothing to append and
          // nothing wrong. Reachable when currentTentId is read from a stale cache.
          if (!(error instanceof TentAlreadyCurrentVisitError)) {
            throw error;
          }
        }
      }

      // Log the consumption only if a drink is selected
      if (saveActions.shouldLogConsumption && selectedDrinkType) {
        // The festival's price for this drink type, not for beer. The server
        // resolves the stored price itself; this one is for the local row the
        // sheet writes before anything reaches the network.
        const priceCents = getDrinkPriceCents(selectedDrinkType);

        await logConsumption.mutateAsync({
          festivalId,
          date: today,
          drinkType: selectedDrinkType,
          tentId: selectedTentId,
          pricePaidCents: calculatePricePaid(priceCents),
          basePriceCents: priceCents,
          volumeMl: 1000,
        });
      }

      // Make sure the day has an attendance row: photos hang off it and the
      // calendar reads it. No `tents` on purpose, which is what leaves the day's
      // visits alone - passing [] would not, since reconciliation treats an empty
      // array as "the day holds no tents" and clears it.
      if (saveActions.shouldTouchAttendance) {
        const result = await updateAttendance.mutateAsync({
          festivalId,
          date: today,
        });

        if (pendingPhotos.length > 0) {
          const attendanceId = result.attendanceId || attendance?.id;
          const userId = user?.id;
          const db = offlineContext?.getDb?.();

          if (attendanceId && userId && db) {
            await enqueuePendingPhotosForAttendance(db, {
              pendingPhotos,
              attendanceId,
              userId,
              festivalId,
              dependsOn: result.attendanceQueueOpId,
              taggedUserIds,
            });
            await offlineContext?.refreshPendingCount?.();
          }
        }
      }

      await invalidateAllLocalQueries(queryClient);
      triggerBackgroundPush(offlineContext);

      await refetchAttendance();

      // Show success toast with appropriate message
      const toastMessage = selectedDrinkType
        ? t("quickAttendance.drinkLogged")
        : t("quickAttendance.saved");

      toast.show({
        placement: "top",
        render: () => (
          <HStack className="items-center gap-2 rounded-lg bg-success-500 px-4 py-3">
            <Check size={18} color={Colors.white} />
            <Text className="font-medium text-white">{toastMessage}</Text>
          </HStack>
        ),
      });

      const shouldAskForPush =
        saveActions.shouldLogConsumption &&
        !!selectedDrinkType &&
        !!currentFestival &&
        isFestivalLiveOrUpcoming(currentFestival);

      // Home asks about the crowd first, then about notifications
      if (selectedTentId) {
        setPendingCrowdReport({ tentIds: [selectedTentId], shouldAskForPush });
      } else if (shouldAskForPush) {
        askForNotifications("drink_logged");
      }

      markSubmitted();

      // Close the sheet
      onClose();
    } catch (error) {
      logger.error("Error saving quick attendance:", error);
      toast.show({
        placement: "top",
        render: () => (
          <HStack className="items-center gap-2 rounded-lg bg-error-500 px-4 py-3">
            <X size={18} color={Colors.white} />
            <Text className="font-medium text-white">{t("common.errors.generic")}</Text>
          </HStack>
        ),
      });
    } finally {
      setIsSaving(false);
    }
  }, [
    festivalId,
    selectedDrinkType,
    selectedTentId,
    today,
    pendingPhotos,
    taggedUserIds,
    attendance?.id,
    currentTentId,
    getDrinkPriceCents,
    calculatePricePaid,
    logConsumption,
    updateAttendance,
    logTentVisit,
    user?.id,
    offlineContext,
    queryClient,
    refetchAttendance,
    toast,
    onClose,
    currentFestival,
    askForNotifications,
    setPendingCrowdReport,
    t,
    markSubmitted,
  ]);

  const isLoading = isSaving;

  return (
    <>
      <Actionsheet isOpen={isOpen} onClose={onClose}>
        <ActionsheetBackdrop />
        <ActionsheetContent>
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>

          <VStack space="lg" className="w-full px-2">
            {/* Header */}
            <VStack space="xs">
              <HStack className="items-center justify-between">
                <Text className="text-lg font-semibold text-typography-900">
                  {t("quickAttendance.sheetTitle")}
                </Text>
                <Pressable onPress={onClose} hitSlop={8}>
                  <X size={24} color={IconColors.default} />
                </Pressable>
              </HStack>
              <Text className="text-sm text-typography-500">
                {t("quickAttendance.sheetDescription")}
              </Text>
            </VStack>

            {/* Drink Type Selector - Single Row */}
            <VStack space="sm" className="items-center">
              <HStack className="justify-center gap-3">
                {DRINK_TYPES.map((type) => {
                  const isSelected = selectedDrinkType === type;
                  const originalCount = drinkCounts[type] || 0;
                  // Show +1 count if selected (but not while saving, to avoid double-counting after refetch)
                  const displayCount = isSelected && !isLoading ? originalCount + 1 : originalCount;
                  const color = getDrinkColor(type);
                  const iconBgColor = isSelected ? BackgroundColors[50] : BackgroundColors[100];

                  return (
                    <Pressable
                      key={type}
                      onPress={() => handleDrinkTypeSelect(type)}
                      disabled={isLoading}
                      className="items-center"
                      accessibilityLabel={t(`attendance.drinkTypes.${type}`)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <VStack
                        className={cn(
                          "relative h-14 w-14 items-center justify-center rounded-xl border-2",
                          isSelected && "bg-background-50",
                          !isSelected && "border-background-200 bg-white",
                        )}
                        style={isSelected ? { borderColor: color } : undefined}
                      >
                        <DrinkIcon
                          type={type}
                          size={28}
                          color={isSelected ? color : IconColors.muted}
                          backgroundColor={iconBgColor}
                        />

                        {/* Count badge */}
                        {displayCount > 0 && (
                          <VStack
                            className="absolute -right-1 -top-1 min-w-[20px] items-center justify-center rounded-full px-1"
                            style={{ backgroundColor: color }}
                          >
                            <Text className="text-xs font-bold text-white">{displayCount}</Text>
                          </VStack>
                        )}
                      </VStack>
                    </Pressable>
                  );
                })}
              </HStack>

              {/* Selected drink type label */}
              {selectedDrinkLabel && (
                <Text
                  className="text-center text-base font-medium text-typography-700"
                  style={{
                    color: selectedDrinkType ? getDrinkColor(selectedDrinkType) : undefined,
                  }}
                >
                  {selectedDrinkLabel}
                </Text>
              )}
            </VStack>

            {/* Tent Selector */}
            {festivalId && (
              <VStack space="xs">
                <Text className="text-sm font-medium text-typography-600">
                  {t("home.quickAttendance.tent")}
                </Text>
                <Pressable
                  onPress={() => setIsTentSheetOpen(true)}
                  disabled={isLoading}
                  className={cn(
                    "flex-row items-center justify-between rounded-lg border px-4 py-3",
                    isLoading
                      ? "border-background-200 bg-background-100"
                      : "border-outline-200 bg-white active:bg-background-50",
                  )}
                >
                  <Text
                    className={cn(selectedTentName ? "text-typography-900" : "text-typography-400")}
                  >
                    {selectedTentName || t("home.quickAttendance.selectTent")}
                  </Text>
                  <ChevronDown
                    size={20}
                    color={isLoading ? IconColors.disabled : IconColors.muted}
                  />
                </Pressable>
              </VStack>
            )}

            {/* Photos Section */}
            <VStack space="xs">
              <Text className="text-sm font-medium text-typography-600">
                {t("home.quickAttendance.photos")}
              </Text>
              <HStack className="flex-wrap gap-2">
                {/* Pending photos */}
                {pendingPhotos.map((photo) => (
                  <View key={photo.id} className="relative">
                    <Image
                      source={{ uri: photo.localUri }}
                      className={cn("h-16 w-16 rounded-lg", isSaving && "opacity-60")}
                      resizeMode="cover"
                      alt=""
                      accessibilityLabel={t("home.quickAttendance.photos")}
                    />
                    {isSaving ? (
                      <View className="absolute inset-0 items-center justify-center">
                        <ActivityIndicator size="small" color={IconColors.white} />
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => handleRemovePendingPhoto(photo.id)}
                        className="absolute -right-2 -top-2 h-5 w-5 items-center justify-center rounded-full bg-background-400"
                      >
                        <Minus size={12} color={IconColors.white} />
                      </Pressable>
                    )}
                  </View>
                ))}

                {/* Loading skeleton while picking */}
                {isPicking && (
                  <View className="h-16 w-16 items-center justify-center rounded-lg bg-background-200">
                    <ActivityIndicator size="small" color={IconColors.muted} />
                  </View>
                )}

                {/* Add button */}
                {!isLoading && (
                  <Pressable
                    onPress={() => setIsSourcePickerOpen(true)}
                    disabled={isPicking}
                    className="h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-background-300 bg-background-50"
                  >
                    <Camera size={20} color={IconColors.muted} />
                  </Pressable>
                )}
              </HStack>
              {pendingPhotos.length > 0 && festivalId && (
                <PhotoTagRow
                  festivalId={festivalId}
                  selectedUserIds={taggedUserIds}
                  onChange={setTaggedUserIds}
                  disabled={isSaving}
                />
              )}
            </VStack>

            {/* Save Button */}
            <Button
              variant="solid"
              action="primary"
              size="lg"
              onPress={handleSave}
              isDisabled={!hasChanges || isLoading}
            >
              {isLoading && <ButtonSpinner color={Colors.white} />}
              <ButtonText>
                {isLoading ? t("common.status.saving") : t("quickAttendance.save")}
              </ButtonText>
            </Button>
          </VStack>
        </ActionsheetContent>
      </Actionsheet>

      {/* Tent Selector Sheet */}
      {festivalId && (
        <TentSelectorSheet
          isOpen={isTentSheetOpen}
          onClose={() => setIsTentSheetOpen(false)}
          festivalId={festivalId}
          mode="single"
          selectedTent={selectedTentId}
          onSelectTent={handleTentSelect}
        />
      )}

      {/* Image Source Picker */}
      <ImageSourcePicker
        isOpen={isSourcePickerOpen}
        onClose={() => setIsSourcePickerOpen(false)}
        onSelect={handleSourceSelect}
        disabled={isPicking}
      />
    </>
  );
}

QuickAttendanceSheet.displayName = "QuickAttendanceSheet";
