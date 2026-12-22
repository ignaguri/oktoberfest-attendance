"use client";

import { formatGamePoints, GAME_BOARD_NAMES, gardenName } from "@prostcounter/shared/game";
import { useGroupGameLeaderboard } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import {
  GAME_BOARDS,
  type GameBoard,
  type GameLeaderboardEntry,
} from "@prostcounter/shared/schemas";
import { Gamepad2 } from "lucide-react";
import { Link } from "next-view-transitions";

import Avatar from "@/components/Avatar/Avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfilePreview } from "@/components/ui/profile-preview";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

/** The group's all-time Beer-Garden Rush boards. */
export function GroupGameBoard({ groupId }: { groupId: string }) {
  const { t } = useTranslation();
  const { data: boards, loading } = useGroupGameLeaderboard(groupId);

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle
          className="flex items-center justify-center gap-2 text-base font-semibold"
          translate="no"
        >
          <Gamepad2 className="size-4" />
          {t("game.title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-32 w-full" />}
        {!loading && !boards && (
          <p className="text-center text-sm text-gray-500">{t("leaderboard.error")}</p>
        )}
        {boards && (
          <Tabs defaultValue={GAME_BOARDS[0]}>
            <TabsList className="w-full" translate="no">
              {GAME_BOARDS.map((board) => (
                <TabsTrigger key={board} value={board}>
                  {GAME_BOARD_NAMES[board]}
                </TabsTrigger>
              ))}
            </TabsList>
            {GAME_BOARDS.map((board) => (
              <TabsContent key={board} value={board}>
                <BoardEntries board={board} entries={boards[board]} />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}

function BoardEntries({ board, entries }: { board: GameBoard; entries: GameLeaderboardEntry[] }) {
  const { t, i18n } = useTranslation();
  const { data: currentUser } = useCurrentUser();

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-4">
        <p className="text-sm text-gray-500">{t("game.boardEmpty")}</p>
        <Button asChild variant="yellow">
          <Link href="/play">{t("game.play")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-1">
      {entries.map((entry) => (
        <li
          key={entry.userId}
          className={cn(
            "flex items-center gap-3 rounded-md px-2 py-1.5",
            entry.userId === currentUser?.id && "bg-yellow-100",
          )}
        >
          <span className="w-6 shrink-0 text-right font-bold tabular-nums">{entry.position}</span>
          <ProfilePreview
            userId={entry.userId}
            username={entry.username}
            fullName={entry.fullName}
            avatarUrl={entry.avatarUrl}
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            <Avatar
              url={entry.avatarUrl}
              fallback={{
                username: entry.username,
                full_name: entry.fullName,
                email: "no.name@email.com",
              }}
              size="small"
            />
            <span className="min-w-0 truncate font-medium">
              {entry.username || entry.fullName || t("leaderboard.noName")}
            </span>
          </ProfilePreview>
          <span className="flex shrink-0 flex-col items-end">
            <span className="font-bold tabular-nums">
              {formatGamePoints(entry.points, i18n.language)}
            </span>
            <span className="text-xs text-gray-500" translate="no">
              {gardenName(board, entry.garden)}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
