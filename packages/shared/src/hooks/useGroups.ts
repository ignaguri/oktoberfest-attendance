/**
 * Shared hooks for group-related data and operations
 *
 * Uses ApiClientContext to get the platform-specific API client
 */

import {
  QueryKeys,
  useApiClient,
  useCancelQueries,
  useGetQueryData,
  useInvalidateQueries,
  useMutation,
  useQuery,
  useSetQueryData,
} from "../data";
import type { WinningCriteria } from "../schemas/group.schema";

/**
 * Hook to fetch user's groups for a festival
 */
export function useUserGroups(festivalId?: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.userGroups("current", festivalId || ""),
    async () => {
      if (!festivalId) return [];

      const { data } = await apiClient.groups.list({ festivalId });
      return data;
    },
    {
      enabled: !!festivalId,
      staleTime: 2 * 60 * 1000, // 2 minutes - group list changes moderately
      gcTime: 10 * 60 * 1000, // 10 minutes cache
      refetchOnWindowFocus: true, // Refresh when returning to tab
    },
  );
}

/**
 * Hook to fetch user's groups across every festival
 *
 * Keyed under userGroups, so the join/create/leave invalidations cover it.
 */
export function useAllUserGroups(enabled = true) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.userGroups("current", "all"),
    async () => {
      const { data } = await apiClient.groups.list();
      return data;
    },
    {
      enabled,
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  );
}

/**
 * Hook to fetch group settings/details
 */
export function useGroupSettings(groupId: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.group(groupId),
    async () => {
      return await apiClient.groups.get(groupId);
    },
    {
      enabled: !!groupId,
      staleTime: 5 * 60 * 1000, // 5 minutes - admin settings change occasionally
      gcTime: 30 * 60 * 1000, // 30 minutes cache
      retry: 2,
    },
  );
}

/**
 * Hook to create a new group with cache invalidation
 */
export function useCreateGroup() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    async (formData: {
      groupName: string;
      festivalId: string;
      winningCriteria?: WinningCriteria;
    }) => {
      // Transform old schema to new API schema
      const response = await apiClient.groups.create({
        name: formData.groupName,
        festivalId: formData.festivalId,
        winningCriteria: formData.winningCriteria || "total_beers",
      });

      return response.data.id; // Return just the ID to match old behavior
    },
    {
      networkMode: "always",
      onSuccess: (_data, variables) => {
        // Invalidate user groups for the specific festival
        invalidateQueries(["user", "current", "groups"]);
        // Invalidate groups for the specific festival
        if (variables.festivalId) {
          invalidateQueries(["groups", variables.festivalId]);
        }
        // Invalidate activity feed (group creation appears in feed)
        invalidateQueries(["activity-feed"]);
        invalidateQueries(QueryKeys.pendingUnlocks());
      },
    },
  );
}

/**
 * Hook to search for groups by name
 * Use this to find groups before joining
 */
export function useGroupSearch(name: string, festivalId?: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.groupSearch(name, festivalId || ""),
    async () => {
      if (!name || name.length < 2) return [];

      const { data } = await apiClient.groups.search({
        name,
        festivalId,
        limit: 10,
      });
      return data;
    },
    {
      enabled: name.length >= 2,
      staleTime: 30 * 1000, // 30 seconds
      gcTime: 60 * 1000, // 1 minute cache
    },
  );
}

/**
 * Hook to join a group by invite token
 */
export function useJoinGroup() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    async (formData: { groupId: string; inviteToken: string }) => {
      const { groupId, inviteToken } = formData;
      return await apiClient.groups.join(groupId, inviteToken);
    },
    {
      onSuccess: () => {
        // Invalidate user groups
        invalidateQueries(["user", "current", "groups"]);
        // Invalidate all groups queries
        invalidateQueries(["user"]);
        invalidateQueries(["groups"]);
        // Invalidate activity feed (joining group appears in feed)
        invalidateQueries(["activity-feed"]);
        invalidateQueries(QueryKeys.pendingUnlocks());
      },
    },
  );
}

/**
 * Hook to join a group using only an invite token
 * Used for deep links and direct token entry
 */
export function useJoinGroupByToken() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    async (inviteToken: string) => {
      return await apiClient.groups.joinByToken(inviteToken);
    },
    {
      onSuccess: () => {
        // Invalidate user groups
        invalidateQueries(["user", "current", "groups"]);
        // Invalidate all groups queries
        invalidateQueries(["user"]);
        invalidateQueries(["groups"]);
        // Invalidate activity feed (joining group appears in feed)
        invalidateQueries(["activity-feed"]);
        invalidateQueries(QueryKeys.pendingUnlocks());
      },
    },
  );
}

/**
 * Hook to update group settings
 */
export function useUpdateGroup() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    async ({
      groupId,
      updates,
    }: {
      groupId: string;
      updates: {
        name?: string;
        winningCriteriaId?: number;
        description?: string | null;
      };
    }) => {
      return await apiClient.groups.update(groupId, updates);
    },
    {
      onSuccess: (_data, { groupId }) => {
        // Invalidate specific group
        invalidateQueries(["group", groupId]);
        // Invalidate user groups
        invalidateQueries(["user", "current", "groups"]);
        // Invalidate activity feed (group updates appear in feed)
        invalidateQueries(["activity-feed"]);
      },
    },
  );
}

// Type for group cache data (used for optimistic updates)
type GroupCacheData = {
  id: string;
  name: string;
  description?: string | null;
  festivalId: string;
  winningCriteria: WinningCriteria;
  inviteToken: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  isMember?: boolean;
};

/**
 * Hook to leave a group with optimistic updates
 */
export function useLeaveGroup() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();
  const setQueryData = useSetQueryData();
  const getQueryData = useGetQueryData();
  const cancelQueries = useCancelQueries();

  return useMutation<
    unknown,
    { groupId: string; userId: string; festivalId?: string },
    { previousGroups: GroupCacheData[] | undefined; festivalId: string | null }
  >(
    async ({ groupId }) => {
      return await apiClient.groups.leave(groupId);
    },
    {
      onMutate: async ({ groupId, festivalId }) => {
        // Cancel any outgoing refetches
        await cancelQueries(["user", "current", "groups"]);

        // Get the festivalId from the group cache if not provided
        let targetFestivalId = festivalId || null;
        if (!targetFestivalId) {
          const groupData = getQueryData<{ data: GroupCacheData }>(QueryKeys.group(groupId));
          targetFestivalId = groupData?.data?.festivalId || null;
        }

        // Snapshot the previous groups
        let previousGroups: GroupCacheData[] | undefined;
        if (targetFestivalId) {
          previousGroups = getQueryData<GroupCacheData[]>(
            QueryKeys.userGroups("current", targetFestivalId),
          );

          // Optimistically remove the group from the list
          if (previousGroups) {
            setQueryData<GroupCacheData[]>(
              QueryKeys.userGroups("current", targetFestivalId),
              previousGroups.filter((g) => g.id !== groupId),
            );
          }
        }

        return { previousGroups, festivalId: targetFestivalId };
      },
      onError: (_error, _variables, context) => {
        // Rollback on error
        if (context?.previousGroups && context?.festivalId) {
          setQueryData<GroupCacheData[]>(
            QueryKeys.userGroups("current", context.festivalId),
            context.previousGroups,
          );
        }
      },
      onSettled: (_data, error, variables) => {
        if (!variables) return;
        const { groupId } = variables;
        // After leaving, the API answers 404 for this group, so the screens still
        // mounted must not reload it.
        const groupOptions = { refetch: error !== null };
        invalidateQueries(["group", groupId], groupOptions);
        invalidateQueries(["user", "current", "groups"]);
        invalidateQueries(["user"]);
        invalidateQueries(["groups"]);
        invalidateQueries(["leaderboard", "group", groupId], groupOptions);
        invalidateQueries(["activity-feed"]);
      },
    },
  );
}

/**
 * Hook to fetch just the group name (lightweight version of useGroupSettings)
 * Useful for breadcrumbs and other components that only need the group name
 */
export function useGroupName(groupId: string) {
  const apiClient = useApiClient();

  return useQuery(
    ["group", groupId, "name"] as const, // Unique key to avoid collision with full group data
    async () => {
      try {
        const response = await apiClient.groups.get(groupId);
        return response.data.name || "Unknown Group";
      } catch {
        return "Unknown Group";
      }
    },
    {
      enabled: !!groupId,
      staleTime: 10 * 60 * 1000, // 10 minutes (same as group settings)
      gcTime: 30 * 60 * 1000, // 30 minutes cache
      retry: 2,
    },
  );
}

/**
 * Hook to fetch group members
 */
export function useGroupMembers(groupId: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.groupMembers(groupId),
    async () => {
      const response = await apiClient.groups.getMembers(groupId);
      return response.data;
    },
    {
      enabled: !!groupId,
      staleTime: 2 * 60 * 1000, // 2 minutes - members join/leave moderately
      gcTime: 15 * 60 * 1000, // 15 minutes cache
      refetchOnWindowFocus: true, // Refresh when returning to tab
    },
  );
}

/**
 * Hook to remove a member from a group
 */
export function useRemoveMember() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    async ({ groupId, userId }: { groupId: string; userId: string }) => {
      return await apiClient.groups.removeMember(groupId, userId);
    },
    {
      onSuccess: (_data, { groupId }) => {
        // Invalidate group members
        invalidateQueries(QueryKeys.groupMembers(groupId));
        // Invalidate group details
        invalidateQueries(QueryKeys.group(groupId));
        // Invalidate group leaderboards only (more specific than all leaderboards)
        invalidateQueries(["leaderboard", "group", groupId]);
        invalidateQueries(QueryKeys.groupGameLeaderboard(groupId));
      },
    },
  );
}

/**
 * Hook to regenerate group invite token
 */
export function useRenewInviteToken() {
  const apiClient = useApiClient();
  const setQueryData = useSetQueryData();
  const getQueryData = useGetQueryData();

  return useMutation(
    async ({ groupId }: { groupId: string }) => {
      return await apiClient.groups.renewToken(groupId);
    },
    {
      onSuccess: ({ inviteToken }, { groupId }) => {
        // Push the rotated token into the group cache so QR/share UIs reflect
        // it without waiting for a refetch. The mutation response is the
        // canonical value, so no invalidate is needed.
        const cached = getQueryData<{ data: GroupCacheData }>(QueryKeys.group(groupId));
        if (cached?.data) {
          setQueryData(QueryKeys.group(groupId), {
            ...cached,
            data: { ...cached.data, inviteToken },
          });
        }
      },
    },
  );
}

/**
 * Hook to fetch group gallery photos
 */
export function useGroupGallery(groupId: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.groupGallery(groupId),
    async () => {
      const response = await apiClient.groups.getGallery(groupId);
      return response.data;
    },
    {
      enabled: !!groupId,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 15 * 60 * 1000, // 15 minutes cache
    },
  );
}

/**
 * Hook to fetch past-festival groups the user can bring to a festival
 *
 * Network-only by design: carry-over is an online action, so this deliberately
 * does not go through the mobile offline SQLite layer.
 */
export function useCarryOverCandidates(festivalId?: string) {
  const apiClient = useApiClient();

  return useQuery(
    QueryKeys.carryOverCandidates(festivalId || ""),
    async () => {
      if (!festivalId) return [];

      const { data } = await apiClient.groups.carryOverCandidates(festivalId);
      return data;
    },
    {
      enabled: !!festivalId,
      staleTime: 5 * 60 * 1000, // 5 minutes - changes only when a group is carried over
      gcTime: 15 * 60 * 1000, // 15 minutes cache
    },
  );
}

/**
 * Hook to carry a group over into another festival
 */
export function useCarryOverGroup() {
  const apiClient = useApiClient();
  const invalidateQueries = useInvalidateQueries();

  return useMutation(
    async ({ groupId, targetFestivalId }: { groupId: string; targetFestivalId: string }) => {
      return await apiClient.groups.carryOver(groupId, targetFestivalId);
    },
    {
      onSuccess: () => {
        invalidateQueries(["groups", "carry-over-candidates"]);
        invalidateQueries(["user", "current", "groups"]);
        invalidateQueries(["groups"]);
        invalidateQueries(["activity-feed"]);
        invalidateQueries(QueryKeys.pendingUnlocks());
      },
    },
  );
}
