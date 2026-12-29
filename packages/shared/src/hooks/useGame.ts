/**
 * Shared hooks for Biergarten Rush, the game inside the app
 */

import { QueryKeys, useApiClient, useInvalidateQueries, useMutation, useQuery } from "../data";
import type {
  CreateGameConnectCodeInput,
  CreateGameConnectCodeResponse,
  GameConnectionsResponse,
  GameContextResponse,
  GroupGameLeaderboardResponse,
  SubmitGameScoreInput,
  SubmitGameScoreResponse,
} from "../schemas/game.schema";

/** The game's own app changes these too, so ask again when someone comes back from it. */
const CHANGED_BY_THE_GAME = { staleTime: 0, refetchOnWindowFocus: true };

/**
 * The player's best per board. Compare `playerId` with the logged-in user
 * before showing it: the web service worker can answer with an older response.
 */
export function useGameContext() {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.gameContext(),
    (): Promise<GameContextResponse> => apiClient.game.context(),
    CHANGED_BY_THE_GAME,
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

/** Says yes to connecting a Biergarten Rush app. */
export function useCreateGameConnectCode() {
  const apiClient = useApiClient();

  return useMutation((input: CreateGameConnectCodeInput): Promise<CreateGameConnectCodeResponse> =>
    apiClient.game.createConnectCode(input),
  );
}

/** The Biergarten Rush apps that save to this account, the last used one first. */
export function useGameConnections() {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.gameConnections(),
    async () => {
      const response: GameConnectionsResponse = await apiClient.game.connections();
      return response.connections;
    },
    CHANGED_BY_THE_GAME,
  );
}

export function useRemoveGameConnection() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation((id: string): Promise<void> => apiClient.game.removeConnection(id), {
    onSuccess: () => {
      invalidateQueries(QueryKeys.gameConnections());
    },
  });
}
