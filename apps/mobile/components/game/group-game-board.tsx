import { formatGamePoints, GAME_BOARD_NAMES, gardenName } from "@prostcounter/shared/game";
import { useGroupGameLeaderboard, usePublicProfile } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import {
  GAME_BOARDS,
  type GameBoard,
  type GameLeaderboardEntry,
} from "@prostcounter/shared/schemas";
import { cn, getInitials } from "@prostcounter/ui";
import { useRouter } from "expo-router";
import { useState } from "react";

import { UserProfileModal } from "@/components/shared/user-profile-modal";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useAuth } from "@/lib/auth/AuthContext";
import { getAvatarUrl } from "@/lib/utils";

const BOARD_TABS = GAME_BOARDS.map((board) => ({ key: board, label: GAME_BOARD_NAMES[board] }));

/** The group's all-time Beer-Garden Rush boards. */
export function GroupGameBoard({ groupId }: { groupId: string }) {
  const { t } = useTranslation();
  const { data: boards, loading, error, refetch } = useGroupGameLeaderboard(groupId);
  const [board, setBoard] = useState<GameBoard>(GAME_BOARDS[0]);

  return (
    <VStack space="sm">
      <Text className="text-sm font-medium text-typography-700">{t("game.title")}</Text>
      <SegmentedControl
        tabs={BOARD_TABS}
        activeTab={board}
        onTabChange={(key) => setBoard(key as GameBoard)}
      />
      {loading && !boards && <Skeleton className="h-32 w-full rounded-lg" />}
      {!loading && !boards && (
        <ErrorState error={error} message={t("leaderboard.error")} onRetry={refetch} />
      )}
      {boards && <BoardEntries board={board} entries={boards[board]} />}
    </VStack>
  );
}

function BoardEntries({ board, entries }: { board: GameBoard; entries: GameLeaderboardEntry[] }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { data: selectedProfile, loading: isLoadingProfile } = usePublicProfile(
    selectedUserId ?? undefined,
  );

  if (entries.length === 0) {
    return (
      <Card variant="outline" size="md" className="items-center bg-white p-6">
        <VStack space="md" className="items-center">
          <Text className="text-center text-typography-500">{t("game.boardEmpty")}</Text>
          <Button onPress={() => router.push("/play")} accessibilityHint={t("game.playHint")}>
            <ButtonText>{t("game.play")}</ButtonText>
          </Button>
        </VStack>
      </Card>
    );
  }

  return (
    <>
      <Card variant="outline" size="md" className="overflow-hidden bg-white p-0">
        {entries.map((entry, index) => {
          const isCurrentUser = entry.userId === user?.id;
          const garden = gardenName(board, entry.garden);
          return (
            <Pressable
              key={entry.userId}
              onPress={() => setSelectedUserId(entry.userId)}
              accessibilityRole="button"
              accessibilityHint={t("activityFeed.viewProfile")}
            >
              <HStack
                space="sm"
                className={cn(
                  "items-center px-3 py-2.5",
                  isCurrentUser && "bg-primary-50",
                  index < entries.length - 1 && "border-b border-outline-50",
                )}
              >
                <Text className="min-w-7 text-center text-sm font-bold text-typography-800">
                  {entry.position}
                </Text>
                <Avatar size="sm">
                  {entry.avatarUrl ? (
                    <AvatarImage source={{ uri: getAvatarUrl(entry.avatarUrl) }} alt="" />
                  ) : (
                    <AvatarFallbackText>
                      {getInitials({ fullName: entry.fullName, username: entry.username })}
                    </AvatarFallbackText>
                  )}
                </Avatar>
                <Text
                  className={cn(
                    "flex-1 text-sm",
                    isCurrentUser ? "font-semibold text-primary-700" : "text-typography-900",
                  )}
                  numberOfLines={1}
                >
                  {entry.username || entry.fullName || t("leaderboard.noName")}
                </Text>
                <VStack className="items-end">
                  <Text className="text-sm font-semibold text-typography-900">
                    {formatGamePoints(entry.points, i18n.language)}
                  </Text>
                  {garden && <Text className="text-xs text-typography-500">{garden}</Text>}
                </VStack>
              </HStack>
            </Pressable>
          );
        })}
      </Card>
      <UserProfileModal
        isOpen={!!selectedUserId}
        onClose={() => setSelectedUserId(null)}
        profile={selectedProfile}
        loading={isLoadingProfile}
        userId={selectedUserId ?? undefined}
      />
    </>
  );
}
