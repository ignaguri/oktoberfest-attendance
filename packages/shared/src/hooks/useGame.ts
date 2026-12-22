/**
 * Shared hooks for Beer-Garden Rush, the game inside the app
 */

import { QueryKeys, useApiClient, useInvalidateQueries, useMutation, useQuery } from "../data";
import type {
  GameContextResponse,
  GroupGameLeaderboardResponse,
  SubmitGameScoreInput,
  SubmitGameScoreResponse,
} from "../schemas/game.schema";

/**
 * The player's best per board. Compare `playerId` with the logged-in user
 * before showing it: the web service worker can answer with an older response.
 */
export function useGameContext() {
  const apiClient = useApiClient();

  return useQuery(QueryKeys.gameContext(), (): Promise<GameContextResponse> =>
    apiClient.game.context(),
  );
}

export function useSubmitGameScore() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    (score: SubmitGameScoreInput): Promise<SubmitGameScoreResponse> =>
      apiClient.game.submitScore(score),
    {
      onSuccess: () => {
        invalidateQueries(QueryKeys.gameContext());
        invalidateQueries(QueryKeys.groupGameLeaderboardAll());
      },
    },
  );
}

/** All-time game boards of a group's members. */
export function useGroupGameLeaderboard(groupId: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.groupGameLeaderboard(groupId),
    async () => {
      const response: GroupGameLeaderboardResponse =
        await apiClient.groups.gameLeaderboard(groupId);
      return response.boards;
    },
    {
      enabled: !!groupId,
      staleTime: 30 * 1000, // 30 seconds, like the group's drinks leaderboard
      refetchOnWindowFocus: true,
    },
  );
}
