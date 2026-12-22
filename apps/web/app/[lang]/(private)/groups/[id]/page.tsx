"use client";

import { useFestival, useSyncFestivalWithGroup } from "@prostcounter/shared/contexts";
import { WINNING_CRITERIA_IDS } from "@prostcounter/shared/schemas";
import { CalendarDays, Images, MessageSquare } from "lucide-react";
import { useParams } from "next/navigation";
import { Link } from "next-view-transitions";
import { toast } from "sonner";

import { GroupGameBoard } from "@/components/Game/GroupGameBoard";
import { Leaderboard } from "@/components/Leaderboard";
import LoadingSpinner from "@/components/LoadingSpinner";
import QRButton from "@/components/QR/QRButton";
import ShareButton from "@/components/ShareButton/ShareButton";
import { Button } from "@/components/ui/button";
import { useCurrentUser, useGroupLeaderboard, useGroupSettings } from "@/lib/data";
import { useTranslation } from "@/lib/i18n/client";
import type { WinningCriteria } from "@/lib/types";

import { JoinGroupForm } from "../JoinGroupForm";

export default function GroupPage() {
  const { t } = useTranslation();
  const params = useParams();
  const groupId = params.id as string;
  const { currentFestival } = useFestival();

  // Fetch group settings
  const {
    data: groupResponse,
    loading: isLoadingGroup,
    error: groupError,
  } = useGroupSettings(groupId);

  const { data: currentUser } = useCurrentUser();

  // The group data is nested inside the response
  const group = groupResponse?.data;

  // Opened from a notification or link, the group can belong to another festival
  useSyncFestivalWithGroup(group?.id, group?.festivalId, (festival) => {
    toast.info(t("festival.switchedToast", { festival: festival.name }));
  });

  const isCreator = !!group && !!currentUser && group.createdBy === currentUser.id;
  const inviteToken = group?.inviteToken ?? null;

  // Fetch leaderboard
  const criteriaId = group ? WINNING_CRITERIA_IDS[group.winningCriteria as WinningCriteria] : 0;
  const { data: leaderboardData, loading: isLoadingLeaderboard } = useGroupLeaderboard(
    groupId,
    criteriaId,
    currentFestival?.id || "",
  );

  const isLoading = isLoadingGroup || isLoadingLeaderboard;
  const isMember = group?.isMember ?? false;

  // Loading state
  if (isLoading && !group) {
    return (
      <div className="flex w-full max-w-lg items-center justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  // Error state
  if (groupError) {
    return (
      <div className="w-full max-w-lg text-center">
        <p className="text-red-500">{t("notifications.error.groupLoadFailed")}</p>
      </div>
    );
  }

  // No group found
  if (!group) {
    return (
      <div className="w-full max-w-lg text-center">
        <p className="text-gray-500">{t("groups.detail.notFound")}</p>
      </div>
    );
  }

  // Non-member view - show join form
  if (!isMember) {
    return (
      <div className="w-full max-w-lg">
        <h2 className="mb-4 text-2xl font-bold">
          {t("groups.join.title")} &quot;{group.name}&quot;
        </h2>
        <JoinGroupForm groupName={group.name} groupId={group.id} />
      </div>
    );
  }

  // Transform leaderboard entries
  const leaderboardEntries =
    leaderboardData?.map(
      (
        entry: {
          userId: string;
          username: string | null;
          fullName: string | null;
          avatarUrl: string | null;
          daysAttended: number;
          totalBeers: number;
          avgBeers: number;
          tentsVisited: number;
          longestStreak: number;
        },
        index: number,
      ) => ({
        userId: entry.userId,
        username: entry.username,
        fullName: entry.fullName,
        avatarUrl: entry.avatarUrl,
        daysAttended: entry.daysAttended,
        totalBeers: entry.totalBeers,
        avgBeers: entry.avgBeers,
        tentsVisited: entry.tentsVisited,
        longestStreak: entry.longestStreak,
        position: index + 1,
      }),
    ) || [];

  return (
    <div className="w-full max-w-lg">
      <div className="mb-4 flex items-center justify-center">
        <h2 className="grow pr-2 text-center text-3xl font-bold">
          {t("groups.pageTitle")} &quot;{group.name}&quot;
        </h2>
        <ShareButton
          groupName={group.name}
          groupId={group.id}
          inviteToken={inviteToken}
          isCreator={isCreator}
        />
      </div>

      {group.memberCount === 1 && (
        <p className="mb-4 rounded-md bg-yellow-50 p-3 text-center text-sm text-yellow-800">
          {t("groups.share.alone")}
        </p>
      )}

      {group.description && <p className="mb-4 text-gray-600">{group.description}</p>}

      <p className="mb-4 text-sm font-medium text-gray-500">
        {t("groups.create.winningCriteria")}: {t(`groups.winningCriteria.${group.winningCriteria}`)}
      </p>

      <p className="text-muted-foreground mb-2 text-xs">{t("leaderboard.scoringNote")}</p>
      <div className="flex flex-col gap-4">
        <Leaderboard
          entries={leaderboardEntries}
          winningCriteria={group.winningCriteria as WinningCriteria}
          showGroupCount={false}
          festivalId={currentFestival?.id}
        />

        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild variant="outline">
              <Link href={`/groups/${groupId}/calendar`}>
                <CalendarDays size={24} />
                <span className="ml-2">{t("calendar.title")}</span>
              </Link>
            </Button>
            <Button asChild variant="yellow">
              <Link href={`/groups/${groupId}/gallery`}>
                <Images size={24} />
                <span className="ml-2">{t("groups.settings.gallery")}</span>
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/groups/${groupId}/messages`}>
                <MessageSquare size={24} />
                <span className="ml-2">{t("groups.messages.title")}</span>
              </Link>
            </Button>
          </div>
          <Button asChild variant="darkYellow">
            <Link href={`/group-settings/${groupId}`}>{t("groups.settings.title")}</Link>
          </Button>
          <div className="flex items-center gap-2">
            <QRButton
              groupName={group.name}
              groupId={group.id}
              inviteToken={inviteToken}
              isCreator={isCreator}
              withText
            />
            <ShareButton
              groupName={group.name}
              groupId={group.id}
              inviteToken={inviteToken}
              isCreator={isCreator}
              withText
            />
          </div>
        </div>

        <GroupGameBoard groupId={groupId} />
      </div>
    </div>
  );
}
