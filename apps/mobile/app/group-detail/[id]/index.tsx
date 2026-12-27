import { buildGroupInviteUrl } from "@prostcounter/shared";
import { useFestival } from "@prostcounter/shared/contexts";
import {
  useGroupGameLeaderboard,
  useGroupLeaderboard,
  useGroupSettings,
  useIncomingJoinRequests,
} from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { WINNING_CRITERIA_IDS } from "@prostcounter/shared/schemas";
import type {
  GroupJoinRequest,
  LeaderboardEntry,
  WinningCriteria,
} from "@prostcounter/shared/schemas";
import { cn } from "@prostcounter/ui";
import * as Clipboard from "expo-clipboard";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Copy,
  Image,
  MessageCircle,
  MoreHorizontal,
  QrCode,
  Settings,
  Share2,
  Trophy,
  Users,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import { Linking, RefreshControl, ScrollView, Share } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { GroupGameBoard } from "@/components/game/group-game-board";
import { QRCodeSheet } from "@/components/groups/qr-code-sheet";
import type { SortOrder } from "@/components/shared/leaderboard";
import { Leaderboard } from "@/components/shared/leaderboard";
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetItem,
  ActionsheetItemText,
} from "@/components/ui/actionsheet";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  useAlertDialog,
} from "@/components/ui/alert-dialog";
import { Badge, BadgeText } from "@/components/ui/badge";
import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { MugLoader } from "@/components/ui/mug-loader";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { useGroupFestivalSync } from "@/hooks/useGroupFestivalSync";
import { useAuth } from "@/lib/auth/AuthContext";
import { IconColors } from "@/lib/constants/colors";
import { hasLostGroupAccess } from "@/lib/groups/group-access";
import { logger } from "@/lib/logger";

const CRITERIA_LABELS: Record<WinningCriteria, string> = {
  days_attended: "groups.criteria.daysAttended",
  total_beers: "groups.criteria.totalBeers",
  avg_beers: "groups.criteria.avgBeers",
  tents_visited: "groups.criteria.tentsVisited",
  longest_streak: "groups.criteria.longestStreak",
};

export default function GroupDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, showQr } = useLocalSearchParams<{ id: string; showQr?: string }>();
  const { user } = useAuth();
  const { currentFestival } = useFestival();
  const { dialog, showDialog, closeDialog } = useAlertDialog();

  // Fetch group settings
  const {
    data: groupResponse,
    loading: isLoadingGroup,
    error: groupError,
    refetch: refetchGroup,
    isRefetching: isRefetchingGroup,
  } = useGroupSettings(id || "");

  // The group data is nested inside the response
  const group = groupResponse?.data;

  // Opened from a notification or link, the group can belong to another festival
  useGroupFestivalSync(group?.id, group?.festivalId);

  // Fetch leaderboard
  const criteriaId = group ? WINNING_CRITERIA_IDS[group.winningCriteria as WinningCriteria] : 0;
  const {
    data: leaderboardData,
    loading: isLoadingLeaderboard,
    refetch: refetchLeaderboard,
    isRefetching: isRefetchingLeaderboard,
  } = useGroupLeaderboard(id || "", criteriaId, currentFestival?.id || "");

  const { refetch: refetchGameBoards, isRefetching: isRefetchingGameBoards } =
    useGroupGameLeaderboard(id || "");

  const isCreator = user?.id === group?.createdBy;
  const { data: incomingJoinRequests } = useIncomingJoinRequests(isCreator);
  const pendingJoinRequestCount = (
    (incomingJoinRequests as GroupJoinRequest[] | null) ?? []
  ).filter((request) => request.groupId === id).length;
  const isLoading = isLoadingGroup || isLoadingLeaderboard;
  const isRefetching = isRefetchingGroup || isRefetchingLeaderboard || isRefetchingGameBoards;

  // QR Code sheet state
  const [isQRCodeOpen, setIsQRCodeOpen] = useState(showQr === "1");
  // Sheets render above the navigator, so it would cover the next screen
  useFocusEffect(useCallback(() => () => setIsQRCodeOpen(false), []));

  // Share action sheet state
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);

  // Sorting state for leaderboard
  const [sortColumn, setSortColumn] = useState<WinningCriteria | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  const shareMessage = group ? t("groups.share.message", { name: group.name }) : "";
  const shareUrl = group?.inviteToken ? buildGroupInviteUrl(group.inviteToken) : "";
  const shareText = group?.inviteToken ? `${shareMessage}\n\n${shareUrl}` : "";

  const handleShare = useCallback(() => {
    if (!group?.inviteToken) {
      showDialog(t("common.status.error"), t("groups.share.noToken"));
      return;
    }
    setIsShareSheetOpen(true);
  }, [group?.inviteToken, showDialog, t]);

  const shareViaWhatsApp = useCallback(async () => {
    if (!group?.inviteToken) return;

    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(shareText)}`;

    try {
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
        setIsShareSheetOpen(false);
      } else {
        showDialog(t("common.status.error"), t("groups.share.whatsappNotInstalled"));
      }
    } catch (error) {
      logger.error("Failed to open WhatsApp:", error);
      showDialog(t("common.status.error"), t("groups.share.whatsappFailed"));
    }
  }, [group?.inviteToken, shareText, showDialog, t]);

  const copyToClipboard = useCallback(async () => {
    if (!group?.inviteToken) return;

    try {
      await Clipboard.setStringAsync(shareText);
      setIsShareSheetOpen(false);
      showDialog(t("common.status.success"), t("groups.share.linkCopied"));
    } catch (error) {
      logger.error("Failed to copy to clipboard:", error);
      showDialog(t("common.status.error"), t("groups.share.copyFailed"));
    }
  }, [group?.inviteToken, shareText, showDialog, t]);

  const openNativeShare = useCallback(async () => {
    if (!group?.inviteToken) return;

    try {
      await Share.share({
        message: shareText,
        title: shareMessage,
      });
      setIsShareSheetOpen(false);
    } catch (error) {
      logger.error("Failed to share:", error);
    }
  }, [group?.inviteToken, shareText, shareMessage]);

  // Handle settings navigation
  const handleSettings = useCallback(() => {
    router.push(`/group-detail/${id}/settings`);
  }, [router, id]);

  // Handle QR code
  const handleQRCode = useCallback(() => {
    setIsQRCodeOpen(true);
  }, []);

  // Handle sort change
  const handleSortChange = useCallback((criteria: WinningCriteria, order: SortOrder) => {
    setSortColumn(criteria);
    setSortOrder(order);
  }, []);

  // Handle gallery navigation
  const handleGallery = useCallback(() => {
    router.push(`/group-detail/${id}/gallery`);
  }, [router, id]);

  // Handle messages navigation
  const handleMessages = useCallback(() => {
    router.push(`/group-detail/${id}/messages`);
  }, [router, id]);

  // Handle refresh
  const onRefresh = useCallback(() => {
    refetchGroup();
    refetchLeaderboard();
    refetchGameBoards();
  }, [refetchGroup, refetchLeaderboard, refetchGameBoards]);

  const handleQRCodeClose = useCallback(() => {
    // The sheet can call this again while it is already closing
    if (!isQRCodeOpen) {
      return;
    }
    setIsQRCodeOpen(false);
    // Someone may have joined while the code was on screen
    onRefresh();
  }, [isQRCodeOpen, onRefresh]);

  // Loading state
  if (isLoading && !group) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50">
        <MugLoader />
      </View>
    );
  }

  // Error state; a failed refresh keeps the group that is already on screen
  if (groupError && (!group || hasLostGroupAccess(groupError))) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50">
        <ErrorState error={groupError} onRetry={refetchGroup} />
      </View>
    );
  }

  // No group found
  if (!group) {
    return (
      <View className="flex-1 items-center justify-center bg-background-50 p-6">
        <Users size={48} color={IconColors.disabled} />
        <Text className="mt-4 text-center text-typography-500">{t("groups.detail.notFound")}</Text>
        <Button variant="outline" action="secondary" className="mt-4" onPress={() => router.back()}>
          <ButtonText>{t("common.buttons.goBack")}</ButtonText>
        </Button>
      </View>
    );
  }

  const winningCriteria = group.winningCriteria as WinningCriteria;
  const criteriaLabel = t(CRITERIA_LABELS[winningCriteria]);
  const isAlone = group.memberCount === 1;

  const qrCodeButton = (
    <Button
      variant={isAlone ? "solid" : "outline"}
      action={isAlone ? "primary" : "secondary"}
      size="sm"
      onPress={handleQRCode}
    >
      <QrCode size={16} color={isAlone ? IconColors.white : IconColors.default} />
      <ButtonText className="ml-1">{t("groups.actions.qrCode")}</ButtonText>
    </Button>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ScrollView
        className="flex-1 bg-background-50"
        refreshControl={<RefreshControl refreshing={isRefetching ?? false} onRefresh={onRefresh} />}
      >
        <VStack space="lg" className="p-4">
          {/* Group Info Card */}
          <Card variant="elevated" size="lg" className="bg-white">
            <VStack space="md">
              {/* Wraps the badge under the title once both no longer fit side by side */}
              <HStack className="flex-wrap items-start justify-between gap-2">
                <VStack space="xs" className="grow basis-48">
                  <Heading size="xl" className="text-typography-900">
                    {group.name}
                  </Heading>
                  <HStack space="sm" className="items-center">
                    <Users size={14} color={IconColors.muted} />
                    <Text className="text-sm text-typography-500">
                      {t("groups.memberCount", {
                        count: group.memberCount || 0,
                      })}
                    </Text>
                  </HStack>
                </VStack>
                <Badge
                  action="warning"
                  variant="solid"
                  size="md"
                  className="max-w-full bg-primary-500"
                >
                  <Trophy size={12} color={IconColors.white} />
                  <BadgeText className="ml-1 shrink text-white">{criteriaLabel}</BadgeText>
                </Badge>
              </HStack>

              {/* Description */}
              {group.description && (
                <Text className="text-sm text-typography-600">{group.description}</Text>
              )}

              {/* Nudge a creator who has not invited anyone yet */}
              {isAlone && (
                <Text className="rounded-md bg-warning-50 p-3 text-sm text-warning-700">
                  {t("groups.share.alone")}
                </Text>
              )}

              {/* Action Buttons */}
              <HStack space="sm" className="mt-2 flex-wrap">
                {isAlone && qrCodeButton}
                <Button variant="outline" action="secondary" size="sm" onPress={handleShare}>
                  <Share2 size={16} color={IconColors.default} />
                  <ButtonText className="ml-1">{t("groups.actions.share")}</ButtonText>
                </Button>
                {!isAlone && qrCodeButton}
                <Button variant="outline" action="secondary" size="sm" onPress={handleGallery}>
                  {/* eslint-disable-next-line jsx-a11y/alt-text */}
                  <Image
                    size={16}
                    color={IconColors.default}
                    accessibilityLabel={t("groups.actions.gallery")}
                  />
                  <ButtonText className="ml-1">{t("groups.actions.gallery")}</ButtonText>
                </Button>
                <Button variant="outline" action="secondary" size="sm" onPress={handleMessages}>
                  <MessageCircle size={16} color={IconColors.default} />
                  <ButtonText className="ml-1">{t("groups.actions.messages")}</ButtonText>
                </Button>
                {isCreator && (
                  <Button
                    variant={isAlone ? "outline" : "solid"}
                    action={isAlone ? "secondary" : "primary"}
                    size="sm"
                    onPress={handleSettings}
                    accessibilityLabel={t("groups.actions.settings")}
                    accessibilityHint={
                      pendingJoinRequestCount > 0
                        ? t("groups.joinRequests.pendingBadge", { count: pendingJoinRequestCount })
                        : undefined
                    }
                  >
                    <Settings size={16} color={isAlone ? IconColors.default : IconColors.white} />
                    <ButtonText className="ml-1">{t("groups.actions.settings")}</ButtonText>
                    {pendingJoinRequestCount > 0 && (
                      <View
                        className={cn(
                          "ml-1 min-w-5 items-center rounded-full px-1.5",
                          isAlone ? "bg-primary-500" : "bg-white",
                        )}
                      >
                        <Text
                          className={cn(
                            "text-xs font-semibold",
                            isAlone ? "text-white" : "text-primary-600",
                          )}
                        >
                          {pendingJoinRequestCount}
                        </Text>
                      </View>
                    )}
                  </Button>
                )}
              </HStack>
            </VStack>
          </Card>

          {/* Leaderboard Section */}
          <VStack space="sm">
            <HStack className="items-center justify-between">
              <Text className="text-sm font-medium text-typography-700">
                {t("groups.detail.leaderboard")}
              </Text>
              {isLoadingLeaderboard && <Spinner size="small" />}
            </HStack>
            <Text className="text-xs text-typography-400">{t("leaderboard.scoringNote")}</Text>

            <Leaderboard
              entries={(leaderboardData as LeaderboardEntry[]) || []}
              winningCriteria={winningCriteria}
              currentUserId={user?.id}
              emptyMessage={t("groups.detail.noMembers")}
              sortable
              onSortChange={handleSortChange}
              activeSortColumn={sortColumn}
              sortOrder={sortOrder}
            />
          </VStack>

          <GroupGameBoard groupId={group.id} />
        </VStack>
      </ScrollView>

      {/* Alert Dialog */}
      <AlertDialog isOpen={dialog.isOpen} onClose={closeDialog} size="md">
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading
              size="lg"
              className={dialog.type === "destructive" ? "text-error-600" : "text-typography-950"}
            >
              {dialog.title}
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mb-4 mt-3">
            <Text size="sm" className="text-typography-500">
              {dialog.message}
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="gap-3">
            <Button action="primary" onPress={closeDialog} className="flex-1">
              <ButtonText>{t("common.buttons.ok")}</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* QR Code Sheet */}
      {group && (
        <QRCodeSheet
          isOpen={isQRCodeOpen}
          onClose={handleQRCodeClose}
          groupId={id!}
          groupName={group.name}
          inviteToken={group.inviteToken}
          isCreator={isCreator}
        />
      )}

      {/* Share Action Sheet */}
      <Actionsheet isOpen={isShareSheetOpen} onClose={() => setIsShareSheetOpen(false)}>
        <ActionsheetBackdrop />
        <ActionsheetContent>
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>
          <VStack space="md" className="w-full">
            <Text className="px-3 text-lg font-semibold text-typography-900">
              {t("groups.actions.share")}
            </Text>
            <ActionsheetItem onPress={shareViaWhatsApp}>
              <MessageCircle size={20} color={IconColors.primary} />
              <ActionsheetItemText>{t("groups.share.viaWhatsApp")}</ActionsheetItemText>
            </ActionsheetItem>
            <ActionsheetItem onPress={copyToClipboard}>
              <Copy size={20} color={IconColors.default} />
              <ActionsheetItemText>{t("groups.share.copyToClipboard")}</ActionsheetItemText>
            </ActionsheetItem>
            <ActionsheetItem onPress={openNativeShare}>
              <MoreHorizontal size={20} color={IconColors.default} />
              <ActionsheetItemText>{t("groups.share.moreOptions")}</ActionsheetItemText>
            </ActionsheetItem>
          </VStack>
        </ActionsheetContent>
      </Actionsheet>
    </GestureHandlerRootView>
  );
}
