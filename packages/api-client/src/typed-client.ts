/**
 * High-level typed API client factory
 *
 * Creates a typed API client with convenience methods for all endpoints.
 * Used by both web (Next.js) and mobile (Expo) apps.
 */

// Import shared schema types
import type {
  AddAdminConsumptionInput,
  AddAdminFestivalTentInput,
  AddAllAdminFestivalTentsInput,
  AdminAttendance,
  AdminFestival,
  AdminFestivalOfficialStats,
  AdminFestivalTent,
  AdminFestivalTentStats,
  AdminGroup,
  AdminGroupMember,
  AdminLocationSession,
  AdminTent,
  AdminUser,
  AdminUserGroup,
  AdminWrappedCacheEntry,
  AnalyticsCohortMembersQuery,
  AnalyticsCohortsResponse,
  AnalyticsFeatureUsageResponse,
  AnalyticsFestivalRetentionResponse,
  AnalyticsFunnelMembersQuery,
  AnalyticsFunnelResponse,
  AnalyticsMembersResponse,
  AnalyticsOverviewResponse,
  AnalyticsRangeQuery,
  AnalyticsScorecardMembersQuery,
  AnalyticsScorecardQuery,
  AnalyticsScorecardResponse,
  AnalyticsTimelineQuery,
  AnalyticsTimelineResponse,
  CopyAdminFestivalTentsInput,
  AttendanceByDate,
  CarryOverCandidatesResponse,
  Consumption,
  CreateGameConnectCodeInput,
  CreateGameConnectCodeResponse,
  CreateMessageResponse,
  CreateAdminFestivalInput,
  CreateAdminTentInput,
  CreateWrappedShareLinkBody,
  CrowdLevel,
  DayPlanResponse,
  DeleteAttendanceResponse,
  DeleteDayPlanResponse,
  DeleteGroupMessageResponse,
  DismissDayFeedbackPromptBody,
  DismissDayFeedbackPromptResponse,
  FeedbackKind,
  FestivalTent,
  FriendActionResponse,
  FriendRequestCountResponse,
  FriendshipStatusCheck,
  GameConnectionsResponse,
  GameContextResponse,
  GetAchievementLeaderboardResponse,
  GetAchievementsWithProgressResponse,
  GetCalendarEventsResponse,
  GetCrowdStatusResponse,
  GetDayFeedbackPromptResponse,
  GetFestivalResponse,
  GetCompanionOptionsResponse,
  GetFriendsGoingResponse,
  GetFriendsWentResponse,
  GetGroupMessagesResponse,
  GetMessageFeedResponse,
  GetPendingUnlocksResponse,
  GetPersonaCollectionResponse,
  GetTaggedPhotosResponse,
  GetTentCrowdReportsResponse,
  GetWrappedFestivalsResponse,
  GetWrappedResponse,
  Group,
  GroupActionResponse,
  GroupGameLeaderboardResponse,
  GroupMessageType,
  GroupWithMembers,
  Highlights,
  LeaderboardResponse,
  ListAchievementsResponse,
  ListAdminFeedbackResponse,
  ListAdminUsersResponse,
  ListAttendancesResponse,
  ListAvailableAchievementsResponse,
  ListDayPlansResponse,
  ListFestivalsResponse,
  ListFriendRequestsResponse,
  ListFriendsResponse,
  ListFriendSuggestionsResponse,
  ListGroupInvitationsResponse,
  ListGroupJoinRequestsResponse,
  ListGroupsResponse,
  ListInvitableUsersResponse,
  ListSentGroupInvitationsResponse,
  ListWrappedShareLinksResponse,
  LogConsumptionInput,
  LogConsumptionResponse,
  MarkUnlocksSeenResponse,
  MissingProfileFields,
  OpenPersonaCardResponse,
  PhotoTagsResponse,
  Profile,
  ProfileDayRow,
  ProfileDetail,
  ProfileShort,
  PublicProfile,
  RegisterLiveActivityTokenInput,
  SearchUsersResponse,
  ShareLang,
  SubmitCrowdReportResponse,
  SubmitFeedbackBody,
  SubmitFeedbackResponse,
  SubmitGameScoreInput,
  SubmitGameScoreResponse,
  TutorialStatus,
  UpdateAdminAttendanceInput,
  UpdateAdminConsumptionInput,
  UpdateAdminFestivalInput,
  UpdateAdminFestivalOfficialStatsInput,
  UpdateAdminGroupInput,
  UpdateAdminTentInput,
  UpdateAdminUserAuthInput,
  UpdateAdminUserProfileInput,
  UpdateGroupMessageResponse,
  UpdatePersonalAttendanceResponse,
  UpsertDayPlanInput,
  WinningCriteriaListResponse,
  WinningCriterion,
  WrappedAccessResult,
  WrappedShareLink,
} from "@prostcounter/shared/schemas";
import type { RecordEventsBody } from "@prostcounter/shared/analytics";
import type { PersonaId, ShareCardKind } from "@prostcounter/shared/wrapped";

/**
 * Headers type compatible with both browser and Node.js environments
 */
export type ApiHeaders = Record<string, string>;

/**
 * Which app is talking to the API.
 *
 * Recorded on `user_active_days.platform`, which gives the iOS/Android/web
 * split and version-correlated churn. Deliberately a closed set: the column is
 * free-text with no CHECK constraint, so the vocabulary is only enforced here.
 */
export type ClientPlatform = "ios" | "android" | "web";

/**
 * Configuration for creating the API client
 */
export interface ApiClientConfig {
  /** Base URL for API requests (e.g., "/api" or "https://api.example.com") */
  baseUrl: string;
  /** Function to get auth headers for requests */
  getAuthHeaders: () => Promise<ApiHeaders>;
  /**
   * Platform this client runs on, sent as `X-Client-Platform`.
   *
   * Leave unset rather than guessing: the header is then omitted entirely and
   * the server records NULL, which is honest, where a wrong value is not.
   */
  clientPlatform?: ClientPlatform;
  /** App version of the calling client, sent as `X-Client-Version`. */
  clientVersion?: string;
  /** Optional callback for logging requests */
  onRequest?: (method: string, url: string, headers: ApiHeaders) => void;
  /** Optional callback for logging responses */
  onResponse?: (method: string, url: string, status: number, data: unknown) => void;
  /** Optional callback for logging errors */
  onError?: (method: string, url: string, error: unknown) => void;
}

/**
 * API response wrapper type
 */
export interface ApiResponse<T> {
  data: T;
  meta?: {
    total?: number;
    limit?: number;
    offset?: number;
  };
}

/**
 * API Error with error code for i18n translation
 */
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Thrown when an authenticated request cannot be made because no valid
 * session token is available. Distinct from ApiError (which represents an
 * HTTP response). Never retried by the client.
 */
export class AuthRequiredError extends Error {
  constructor(message = "No authenticated session available") {
    super(message);
    this.name = "AuthRequiredError";
  }
}

/**
 * Parse JSON response with error handling and type safety
 */
async function parseJsonResponse<T>(response: Response): Promise<T> {
  try {
    const data = await response.json();
    return data as T;
  } catch (error) {
    throw new Error(
      `Failed to parse JSON response: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Extract error message from API error response.
 * The API returns errors in the format: { error: { message, code, statusCode } }
 */
async function extractApiError(response: Response, fallbackMessage: string): Promise<never> {
  const body = await parseJsonResponse<{
    error?: { message?: string; code?: string; statusCode?: number };
  }>(response).catch(() => ({ error: undefined }));
  throw new ApiError(
    body?.error?.code ?? "UNKNOWN_ERROR",
    body?.error?.message ?? fallbackMessage,
    body?.error?.statusCode ?? response.status,
  );
}

/**
 * Create a typed API client with all endpoint methods
 */
export function createTypedApiClient(config: ApiClientConfig) {
  const {
    baseUrl,
    getAuthHeaders: getConfiguredAuthHeaders,
    clientPlatform,
    clientVersion,
    onRequest,
    onResponse,
    onError,
  } = config;

  // packages/api/src/middleware/auth.ts reads these two headers on every
  // authenticated request and feeds them to record_user_active_day. They are
  // merged into getAuthHeaders rather than added per endpoint because every
  // method below already awaits it, so one wrapper covers all of them instead
  // of ~100 identical edits that would then have to be repeated on each new
  // endpoint. Built once, since neither value changes over a client's lifetime.
  const clientHeaders: ApiHeaders = {};
  if (clientPlatform) {
    clientHeaders["X-Client-Platform"] = clientPlatform;
  }
  if (clientVersion) {
    clientHeaders["X-Client-Version"] = clientVersion;
  }

  // The last headers getAuthHeaders produced, for events.record's keepalive
  // sends: those run as the page unloads, when an await before fetch() means
  // the request is never issued.
  let lastAuthHeaders: ApiHeaders | null = null;

  async function getAuthHeaders(): Promise<ApiHeaders> {
    try {
      const headers = { ...(await getConfiguredAuthHeaders()), ...clientHeaders };
      lastAuthHeaders = headers;
      return headers;
    } catch (error) {
      // Signed out (mobile throws AuthRequiredError): forget the old token so a
      // later keepalive send cannot go out under the previous account.
      lastAuthHeaders = null;
      throw error;
    }
  }

  /**
   * Wrapper around fetch that includes logging
   */
  async function fetchWithLogging(
    method: string,
    url: string,
    options: RequestInit,
  ): Promise<Response> {
    try {
      // Log request
      if (onRequest) {
        onRequest(method, url, options.headers as ApiHeaders);
      }

      const response = await fetch(url, options);

      // Log response
      if (onResponse) {
        const clonedResponse = response.clone();
        try {
          const data = await clonedResponse.json();
          onResponse(method, url, response.status, data);
        } catch {
          // Response wasn't JSON, that's okay
          onResponse(method, url, response.status, null);
        }
      }

      return response;
    } catch (error) {
      // Log error
      if (onError) {
        onError(method, url, error);
      }
      throw error;
    }
  }

  return {
    /**
     * Attendance API
     */
    attendance: {
      async list(query?: {
        festivalId?: string;
        limit?: number;
        offset?: number;
        include?: "tent_visits";
      }): Promise<ListAttendancesResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.festivalId) params.set("festivalId", query.festivalId);
        if (query?.limit) params.set("limit", query.limit.toString());
        if (query?.offset) params.set("offset", query.offset.toString());
        if (query?.include) params.set("include", query.include);

        const url = `${baseUrl}/v1/attendance?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch attendances");
        }
        return parseJsonResponse<ListAttendancesResponse>(response);
      },

      async delete(attendanceId: string): Promise<DeleteAttendanceResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/attendance/${attendanceId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to delete attendance");
        }
        return parseJsonResponse<DeleteAttendanceResponse>(response);
      },

      async create(data: {
        festivalId: string;
        date: string;
        tents?: string[];
        amount?: number;
      }): Promise<{ attendanceId: string; tentsChanged: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/attendance`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to create attendance");
        }
        return parseJsonResponse<{
          attendanceId: string;
          tentsChanged: boolean;
        }>(response);
      },

      async updatePersonal(data: {
        festivalId: string;
        date: string;
        tents?: string[];
        amount?: number;
        /**
         * Id to store the day under when this call creates it, so an offline
         * client keeps the id it already queued operations against. An existing
         * day keeps its own, which is what comes back in `attendanceId`.
         */
        attendanceId?: string;
      }): Promise<UpdatePersonalAttendanceResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/attendance/personal`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update attendance");
        }
        return parseJsonResponse<UpdatePersonalAttendanceResponse>(response);
      },

      /**
       * Append one visit to a tent.
       *
       * Distinct from updatePersonal, whose `tents` is the set the day should
       * end up with: this records returning to a tent later the same day, which
       * a set cannot express.
       */
      async logTentVisit(data: {
        festivalId: string;
        tentId: string;
        visitedAt: string;
        tentVisitId?: string;
      }): Promise<{
        tentVisitId: string;
        attendanceId: string;
        visitedAt: string;
        visitDate: string;
        replayed: boolean;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/attendance/tent-visits`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to log tent visit");
        }
        return parseJsonResponse<{
          tentVisitId: string;
          attendanceId: string;
          visitedAt: string;
          visitDate: string;
          replayed: boolean;
        }>(response);
      },

      async checkInFromReservation(
        reservationId: string,
      ): Promise<{ success: boolean; message: string; attendanceId?: string }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/attendance/check-in/${reservationId}`,
          {
            method: "POST",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to check in");
        }
        return parseJsonResponse<{
          success: boolean;
          message: string;
          attendanceId?: string;
        }>(response);
      },

      async getByDate(query: {
        festivalId: string;
        date: string;
      }): Promise<{ attendance: AttendanceByDate | null }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          festivalId: query.festivalId,
          date: query.date,
        });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/attendance/by-date?${params}`,
          {
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch attendance");
        }
        return parseJsonResponse<{ attendance: AttendanceByDate | null }>(response);
      },

      async friendsWent(festivalId: string, date: string): Promise<GetFriendsWentResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ festivalId, date });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/attendance/friends-went?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch friends who went");
        }
        return parseJsonResponse<GetFriendsWentResponse>(response);
      },
    },

    /**
     * Consumption API
     */
    consumption: {
      async log(data: LogConsumptionInput): Promise<LogConsumptionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/consumption`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to log consumption");
        }
        return parseJsonResponse<LogConsumptionResponse>(response);
      },

      async list(query: {
        festivalId: string;
        date: string;
      }): Promise<{ consumptions: Consumption[] }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          festivalId: query.festivalId,
          date: query.date,
        });
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/consumption?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch consumptions");
        }
        return parseJsonResponse<{ consumptions: Consumption[] }>(response);
      },

      async delete(consumptionId: string): Promise<{ success: boolean; message: string }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/consumption/${consumptionId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to delete consumption");
        }
        return parseJsonResponse<{ success: boolean; message: string }>(response);
      },
    },

    /**
     * Lock-screen counter (Live Activity / ongoing notification) push tokens
     */
    liveActivity: {
      async registerToken(data: RegisterLiveActivityTokenInput): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/live-activity/token`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to register live activity token");
        }
        return parseJsonResponse<{ success: boolean }>(response);
      },

      async deleteToken(token: string): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/live-activity/token`, {
          method: "DELETE",
          headers,
          body: JSON.stringify({ token }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to delete live activity token");
        }
        return parseJsonResponse<{ success: boolean }>(response);
      },
    },

    /**
     * Biergarten Rush API
     */
    game: {
      async context(): Promise<GameContextResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/game/context`, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch game context");
        }
        return parseJsonResponse<GameContextResponse>(response);
      },

      async submitScore(data: SubmitGameScoreInput): Promise<SubmitGameScoreResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/game/scores`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to submit game score");
        }
        return parseJsonResponse<SubmitGameScoreResponse>(response);
      },

      async createConnectCode(
        data: CreateGameConnectCodeInput,
      ): Promise<CreateGameConnectCodeResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/game/connect-codes`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to connect the game");
        }
        return parseJsonResponse<CreateGameConnectCodeResponse>(response);
      },

      async connections(): Promise<GameConnectionsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/game/connections`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch connected games");
        }
        return parseJsonResponse<GameConnectionsResponse>(response);
      },

      async removeConnection(id: string): Promise<void> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/game/connections/${id}`, {
          method: "DELETE",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to disconnect the game");
        }
      },
    },

    /**
     * Groups API
     */
    groups: {
      async list(query?: { festivalId?: string }): Promise<ListGroupsResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams(
          query?.festivalId ? { festivalId: query.festivalId } : {},
        );
        const url = `${baseUrl}/v1/groups?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch groups");
        }
        return parseJsonResponse<ListGroupsResponse>(response);
      },

      async search(query: { name: string; festivalId?: string; limit?: number }): Promise<{
        data: Array<{
          id: string;
          name: string;
          festivalId: string;
          memberCount: number;
          joinRequestPending?: boolean;
        }>;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ name: query.name });
        if (query.festivalId) params.set("festivalId", query.festivalId);
        if (query.limit) params.set("limit", query.limit.toString());
        const url = `${baseUrl}/v1/groups/search?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to search groups");
        }
        return parseJsonResponse(response);
      },

      async get(groupId: string): Promise<ApiResponse<GroupWithMembers>> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/groups/${groupId}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group");
        }
        const group = await parseJsonResponse<GroupWithMembers>(response);
        return { data: group };
      },

      async create(data: {
        name: string;
        festivalId: string;
        winningCriteria?: string;
      }): Promise<ApiResponse<Group>> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/groups`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to create group");
        }
        const group = await parseJsonResponse<Group>(response);
        return { data: group };
      },

      async join(groupId: string, inviteToken: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/groups/${groupId}/join`, {
          method: "POST",
          headers,
          body: JSON.stringify({ inviteToken }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to join group");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async requestToJoin(groupId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/${groupId}/join-requests`,
          { method: "POST", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to request to join group");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async cancelJoinRequest(groupId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/groups/${groupId}/join-requests/mine`,
          { method: "DELETE", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to cancel join request");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async getIncomingJoinRequests(): Promise<ListGroupJoinRequestsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/join-requests/incoming`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch join requests");
        }
        return parseJsonResponse<ListGroupJoinRequestsResponse>(response);
      },

      async acceptJoinRequest(requestId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/join-requests/${requestId}/accept`,
          { method: "POST", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to accept join request");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async declineJoinRequest(requestId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/join-requests/${requestId}/decline`,
          { method: "POST", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to decline join request");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async getInvitableUsers(groupId: string, q: string): Promise<ListInvitableUsersResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/${groupId}/invitable-users?q=${encodeURIComponent(q)}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to search people to invite");
        }
        return parseJsonResponse<ListInvitableUsersResponse>(response);
      },

      async inviteToGroup(groupId: string, inviteeId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/${groupId}/invitations`,
          {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({ inviteeId }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to send invitation");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async getSentInvitations(groupId: string): Promise<ListSentGroupInvitationsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/${groupId}/invitations`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch sent invitations");
        }
        return parseJsonResponse<ListSentGroupInvitationsResponse>(response);
      },

      async getIncomingInvitations(): Promise<ListGroupInvitationsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/invitations/incoming`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group invitations");
        }
        return parseJsonResponse<ListGroupInvitationsResponse>(response);
      },

      async acceptGroupInvitation(invitationId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/invitations/${invitationId}/accept`,
          { method: "POST", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to accept invitation");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async declineGroupInvitation(invitationId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/invitations/${invitationId}/decline`,
          { method: "POST", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to decline invitation");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async cancelGroupInvitation(invitationId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/groups/invitations/${invitationId}`,
          { method: "DELETE", headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to withdraw invitation");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async leave(groupId: string): Promise<GroupActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/groups/${groupId}/leave`, {
          method: "POST",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to leave group");
        }
        return parseJsonResponse<GroupActionResponse>(response);
      },

      async leaderboard(groupId: string): Promise<LeaderboardResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/${groupId}/leaderboard`,
          {
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group leaderboard");
        }
        return parseJsonResponse<LeaderboardResponse>(response);
      },

      async gameLeaderboard(groupId: string): Promise<GroupGameLeaderboardResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/${groupId}/game-leaderboard`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group game leaderboard");
        }
        return parseJsonResponse<GroupGameLeaderboardResponse>(response);
      },

      async update(
        groupId: string,
        data: {
          name?: string;
          winningCriteriaId?: number;
          description?: string | null;
        },
      ): Promise<Group> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/groups/${groupId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update group");
        }
        return parseJsonResponse<Group>(response);
      },

      async getMembers(groupId: string): Promise<{
        data: Array<{
          userId: string;
          username: string;
          fullName: string | null;
          avatarUrl: string | null;
          joinedAt: string;
        }>;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/groups/${groupId}/members`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group members");
        }
        return parseJsonResponse(response);
      },

      async removeMember(
        groupId: string,
        userId: string,
      ): Promise<{ success: boolean; message: string }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/groups/${groupId}/members/${userId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to remove member");
        }
        return parseJsonResponse<{ success: boolean; message: string }>(response);
      },

      async renewToken(groupId: string): Promise<{ inviteToken: string }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/${groupId}/token/renew`,
          {
            method: "POST",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to regenerate invite token");
        }
        return parseJsonResponse<{ inviteToken: string }>(response);
      },

      async carryOverCandidates(festivalId: string): Promise<CarryOverCandidatesResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/carry-over-candidates?festivalId=${festivalId}`,
          {
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch carry-over candidates");
        }
        return parseJsonResponse<CarryOverCandidatesResponse>(response);
      },

      async carryOver(groupId: string, targetFestivalId: string): Promise<Group> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/groups/${groupId}/carry-over`,
          {
            method: "POST",
            headers,
            body: JSON.stringify({ targetFestivalId }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to carry group over");
        }
        return parseJsonResponse<Group>(response);
      },

      async getGallery(groupId: string): Promise<{
        data: Array<{
          id: string;
          userId: string;
          username: string;
          fullName: string | null;
          avatarUrl: string | null;
          pictureUrl: string;
          date: string;
          createdAt: string;
        }>;
        total: number;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/groups/${groupId}/gallery`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group gallery");
        }
        return parseJsonResponse(response);
      },

      async joinByToken(inviteToken: string): Promise<{
        success: boolean;
        message: string;
        group: Group;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/groups/join-by-token`, {
          method: "POST",
          headers,
          body: JSON.stringify({ inviteToken }),
        });
        if (!response.ok) {
          const errorResponse = await parseJsonResponse<{
            error?: { message?: string; code?: string; statusCode?: number };
          }>(response).catch(() => ({ error: undefined }));
          const message = errorResponse?.error?.message || "Failed to join group";
          const code = errorResponse?.error?.code || "UNKNOWN_ERROR";
          throw new ApiError(code, message, response.status);
        }
        return parseJsonResponse(response);
      },
    },

    /**
     * Leaderboard API
     */
    leaderboard: {
      async global(query?: {
        festivalId?: string;
        sortBy?: string;
        limit?: number;
        offset?: number;
      }): Promise<LeaderboardResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.festivalId) params.set("festivalId", query.festivalId);
        if (query?.sortBy) params.set("sortBy", query.sortBy);
        if (query?.limit) params.set("limit", query.limit.toString());
        if (query?.offset) params.set("offset", query.offset.toString());
        const url = `${baseUrl}/v1/leaderboard?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch global leaderboard");
        }
        return parseJsonResponse<LeaderboardResponse>(response);
      },

      async winningCriteria(): Promise<WinningCriteriaListResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/leaderboard/winning-criteria`,
          {
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch winning criteria");
        }
        return parseJsonResponse<WinningCriteriaListResponse>(response);
      },
    },

    /**
     * Achievements API
     */
    achievements: {
      async list(query?: {
        festivalId?: string;
        category?: string;
      }): Promise<ListAchievementsResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.festivalId) params.set("festivalId", query.festivalId);
        if (query?.category) params.set("category", query.category);
        const url = `${baseUrl}/v1/achievements?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch achievements");
        }
        return parseJsonResponse<ListAchievementsResponse>(response);
      },

      async getWithProgress(festivalId: string): Promise<GetAchievementsWithProgressResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ festivalId });
        const url = `${baseUrl}/v1/achievements/with-progress?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch achievements with progress");
        }
        return parseJsonResponse<GetAchievementsWithProgressResponse>(response);
      },

      async leaderboard(festivalId: string): Promise<GetAchievementLeaderboardResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ festivalId });
        const url = `${baseUrl}/v1/achievements/leaderboard?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch achievement leaderboard");
        }
        return parseJsonResponse<GetAchievementLeaderboardResponse>(response);
      },

      async available(): Promise<ListAvailableAchievementsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/achievements/available`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch available achievements");
        }
        return parseJsonResponse<ListAvailableAchievementsResponse>(response);
      },

      async pending(): Promise<GetPendingUnlocksResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/achievements/pending`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch pending unlocks");
        }
        return parseJsonResponse<GetPendingUnlocksResponse>(response);
      },

      async markSeen(eventIds: string[]): Promise<MarkUnlocksSeenResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/achievements/seen`, {
          method: "POST",
          headers,
          body: JSON.stringify({ eventIds }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to acknowledge unlocks");
        }
        return parseJsonResponse<MarkUnlocksSeenResponse>(response);
      },
    },

    /**
     * Tents API
     */
    tents: {
      async list(query?: { festivalId?: string }): Promise<ApiResponse<FestivalTent[]>> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.festivalId) params.set("festivalId", query.festivalId);
        const url = `${baseUrl}/v1/tents?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch tents");
        }
        return parseJsonResponse<ApiResponse<FestivalTent[]>>(response);
      },

      /**
       * Get nearby tents based on location
       */
      async getNearby(query: {
        latitude: number;
        longitude: number;
        radiusMeters?: number;
        festivalId?: string;
      }): Promise<{
        tents: Array<{
          tentId: string;
          tentName: string;
          category: string | null;
          latitude: number;
          longitude: number;
          distanceMeters: number;
          beerPrice: number | null;
        }>;
        userLocation: { latitude: number; longitude: number };
        radiusMeters: number;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        params.set("latitude", query.latitude.toString());
        params.set("longitude", query.longitude.toString());
        if (query.radiusMeters) params.set("radiusMeters", query.radiusMeters.toString());
        if (query.festivalId) params.set("festivalId", query.festivalId);
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/tents/nearby?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch nearby tents");
        }
        return parseJsonResponse(response);
      },

      /**
       * Get current crowd status for all tents in a festival
       */
      async getCrowdStatus(query: { festivalId: string }): Promise<GetCrowdStatusResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          festivalId: query.festivalId,
        });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/tents/crowd-status?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch crowd status");
        }
        return parseJsonResponse<GetCrowdStatusResponse>(response);
      },

      /**
       * Get recent crowd reports for a specific tent
       */
      async getCrowdReports(
        tentId: string,
        query: { festivalId: string },
      ): Promise<GetTentCrowdReportsResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          festivalId: query.festivalId,
        });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/tents/${tentId}/crowd-reports?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch crowd reports");
        }
        return parseJsonResponse<GetTentCrowdReportsResponse>(response);
      },

      /**
       * Submit a crowd report for a tent
       */
      async submitCrowdReport(
        tentId: string,
        data: {
          festivalId: string;
          crowdLevel: CrowdLevel;
          waitTimeMinutes?: number;
        },
      ): Promise<SubmitCrowdReportResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/tents/${tentId}/crowd-report`,
          {
            method: "POST",
            headers,
            body: JSON.stringify(data),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to submit crowd report");
        }
        return parseJsonResponse<SubmitCrowdReportResponse>(response);
      },
    },

    /**
     * Feedback API: the day prompt, bug reports and ideas
     */
    feedback: {
      async getDayPrompt(): Promise<GetDayFeedbackPromptResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/feedback/prompt`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch the feedback prompt");
        }
        return parseJsonResponse<GetDayFeedbackPromptResponse>(response);
      },

      async submit(body: SubmitFeedbackBody): Promise<SubmitFeedbackResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/feedback`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to send feedback");
        }
        return parseJsonResponse<SubmitFeedbackResponse>(response);
      },

      async dismissDayPrompt(
        body: DismissDayFeedbackPromptBody,
      ): Promise<DismissDayFeedbackPromptResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/feedback/prompt/dismiss`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to dismiss the feedback prompt");
        }
        return parseJsonResponse<DismissDayFeedbackPromptResponse>(response);
      },
    },

    /**
     * Usage events (fire-and-forget, see packages/shared/src/analytics).
     *
     * Deliberately bypasses fetchWithLogging: on mobile its onError and
     * onResponse hooks report to Sentry, and a lost analytics batch is not an
     * error worth an event. Throws on a network failure or non-2xx so the
     * tracker can schedule its single retry; nothing else looks at the result.
     * keepalive lets a flush started as a web tab hides outlive the page; it
     * reuses the last auth headers so fetch() starts synchronously, before the
     * page is gone. A token that expired since then gets a 401 and the batch is
     * dropped like any failed one.
     */
    events: {
      async record(body: RecordEventsBody, options?: { keepalive?: boolean }): Promise<void> {
        const headers =
          options?.keepalive && lastAuthHeaders ? lastAuthHeaders : await getAuthHeaders();
        const response = await fetch(`${baseUrl}/v1/events`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
          keepalive: options?.keepalive ?? false,
        });
        if (!response.ok) {
          throw new ApiError("EVENTS_NOT_RECORDED", "Failed to record events", response.status);
        }
      },
    },

    /**
     * Festivals API
     */
    festivals: {
      async list(query?: { status?: string; isActive?: boolean }): Promise<ListFestivalsResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.status) params.set("status", query.status);
        if (query?.isActive !== undefined) params.set("isActive", query.isActive.toString());
        const url = `${baseUrl}/v1/festivals?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch festivals");
        }
        return parseJsonResponse<ListFestivalsResponse>(response);
      },

      async get(festivalId: string): Promise<GetFestivalResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/festivals/${festivalId}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch festival");
        }
        return parseJsonResponse<GetFestivalResponse>(response);
      },
    },

    /**
     * Calendar API
     */
    calendar: {
      async personal(festivalId: string): Promise<GetCalendarEventsResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ festivalId });
        const url = `${baseUrl}/v1/calendar/personal?${params}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch personal calendar");
        }
        return parseJsonResponse<GetCalendarEventsResponse>(response);
      },

      async group(groupId: string): Promise<GetCalendarEventsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/calendar/group/${groupId}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group calendar");
        }
        return parseJsonResponse<GetCalendarEventsResponse>(response);
      },
    },

    /**
     * Profile API
     */
    profile: {
      async get(): Promise<{ profile: ProfileShort }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/profile`, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch profile");
        }
        return parseJsonResponse<{ profile: ProfileShort }>(response);
      },

      async update(data: {
        username?: string;
        full_name?: string;
        tip_mode?: Profile["tip_mode"];
        tip_fixed_amount?: number | null;
      }): Promise<{ profile: Profile }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/profile`, {
          method: "PUT",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update profile");
        }
        return parseJsonResponse<{ profile: Profile }>(response);
      },

      async delete(): Promise<{ success: boolean; message: string }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/profile`, {
          method: "DELETE",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to delete account");
        }
        return parseJsonResponse<{ success: boolean; message: string }>(response);
      },

      async getTutorialStatus(): Promise<{ status: TutorialStatus }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/profile/tutorial`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch tutorial status");
        }
        return parseJsonResponse<{ status: TutorialStatus }>(response);
      },

      async completeTutorial(): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/profile/tutorial/complete`, {
          method: "POST",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to complete tutorial");
        }
        return parseJsonResponse<{ success: boolean }>(response);
      },

      async resetTutorial(): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/profile/tutorial/reset`, {
          method: "POST",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to reset tutorial");
        }
        return parseJsonResponse<{ success: boolean }>(response);
      },

      async getMissingFields(): Promise<{
        missingFields: MissingProfileFields;
        hasMissingFields: boolean;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/profile/missing-fields`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch missing fields");
        }
        return parseJsonResponse(response);
      },

      async getHighlights(festivalId: string): Promise<{ highlights: Highlights }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ festivalId });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/profile/highlights?${params}`,
          {
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch highlights");
        }
        return parseJsonResponse<{ highlights: Highlights }>(response);
      },

      async getAvatarUploadUrl(query: {
        fileName: string;
        fileType: string;
        fileSize: number;
      }): Promise<{
        uploadUrl: string;
        fileName: string;
        expiresIn: number;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          fileName: query.fileName,
          fileType: query.fileType,
          fileSize: query.fileSize.toString(),
        });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/profile/avatar/upload-url?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to get avatar upload URL");
        }
        return parseJsonResponse(response);
      },

      async confirmAvatarUpload(fileName: string): Promise<{
        success: boolean;
        fileName: string;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/profile/avatar/confirm`, {
          method: "POST",
          headers,
          body: JSON.stringify({ fileName }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to confirm avatar upload");
        }
        return parseJsonResponse(response);
      },

      async getPublicProfile(
        userId: string,
        festivalId?: string,
      ): Promise<{ profile: PublicProfile }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (festivalId) {
          params.append("festivalId", festivalId);
        }
        const queryString = params.toString();
        const url = `${baseUrl}/v1/profiles/${userId}${queryString ? `?${queryString}` : ""}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch public profile");
        }
        return parseJsonResponse<{ profile: PublicProfile }>(response);
      },

      async getProfileDetail(
        userId: string,
        festivalId?: string,
      ): Promise<{ profile: ProfileDetail }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (festivalId) {
          params.append("festivalId", festivalId);
        }
        const queryString = params.toString();
        const url = `${baseUrl}/v1/profiles/${userId}/detail${queryString ? `?${queryString}` : ""}`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch profile detail");
        }
        return parseJsonResponse<{ profile: ProfileDetail }>(response);
      },

      async getProfileDays(
        userId: string,
        festivalId: string,
      ): Promise<{ days: ProfileDayRow[] }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/profiles/${userId}/festivals/${festivalId}/days`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch profile days");
        }
        return parseJsonResponse<{ days: ProfileDayRow[] }>(response);
      },
    },

    /**
     * Day plans API: one mark per festival day, a plan to go or a reservation
     */
    dayPlans: {
      async list(festivalId: string): Promise<ListDayPlansResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/festivals/${festivalId}/plans`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch day plans");
        }
        return parseJsonResponse<ListDayPlansResponse>(response);
      },

      async upsert(
        festivalId: string,
        date: string,
        data: UpsertDayPlanInput,
      ): Promise<DayPlanResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "PUT",
          `${baseUrl}/v1/festivals/${festivalId}/days/${date}/plan`,
          {
            method: "PUT",
            headers,
            body: JSON.stringify(data),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to save day plan");
        }
        return parseJsonResponse<DayPlanResponse>(response);
      },

      async remove(festivalId: string, date: string): Promise<DeleteDayPlanResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/festivals/${festivalId}/days/${date}/plan`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to remove day plan");
        }
        return parseJsonResponse<DeleteDayPlanResponse>(response);
      },

      async friendsGoing(festivalId: string): Promise<GetFriendsGoingResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/festivals/${festivalId}/friends-going`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch friends going");
        }
        return parseJsonResponse<GetFriendsGoingResponse>(response);
      },

      async companionOptions(festivalId: string): Promise<GetCompanionOptionsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/festivals/${festivalId}/plan-companions`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch plan companions");
        }
        return parseJsonResponse<GetCompanionOptionsResponse>(response);
      },
    },

    /**
     * Reservations API
     */
    reservations: {
      async list(query?: {
        festivalId?: string;
        status?: "pending" | "confirmed" | "checked_in" | "cancelled" | "expired";
        upcoming?: boolean;
        limit?: number;
        offset?: number;
      }): Promise<{
        reservations: Array<{
          id: string;
          userId: string;
          festivalId: string;
          tentId: string;
          tentName?: string;
          startAt: string;
          endAt: string | null;
          status: "pending" | "confirmed" | "checked_in" | "cancelled" | "expired";
          note: string | null;
          visibleToGroups: boolean;
          autoCheckin: boolean;
          reminderOffsetMinutes: number;
          reminderSentAt: string | null;
          promptSentAt: string | null;
          processedAt: string | null;
          createdAt: string;
          updatedAt: string | null;
        }>;
        total: number;
        limit: number;
        offset: number;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.festivalId) params.set("festivalId", query.festivalId);
        if (query?.status) params.set("status", query.status);
        if (query?.upcoming !== undefined) params.set("upcoming", query.upcoming.toString());
        if (query?.limit) params.set("limit", query.limit.toString());
        if (query?.offset) params.set("offset", query.offset.toString());

        const response = await fetchWithLogging("GET", `${baseUrl}/v1/reservations?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch reservations");
        }
        return parseJsonResponse(response);
      },

      async get(reservationId: string): Promise<{
        reservation: {
          id: string;
          userId: string;
          festivalId: string;
          tentId: string;
          tentName?: string;
          startAt: string;
          endAt: string | null;
          status: "pending" | "confirmed" | "checked_in" | "cancelled" | "expired";
          note: string | null;
          visibleToGroups: boolean;
          autoCheckin: boolean;
          reminderOffsetMinutes: number;
          reminderSentAt: string | null;
          promptSentAt: string | null;
          processedAt: string | null;
          createdAt: string;
          updatedAt: string | null;
        };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/reservations/${reservationId}`,
          {
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch reservation");
        }
        return parseJsonResponse(response);
      },

      async create(data: {
        festivalId: string;
        tentId: string;
        startAt: string;
        endAt?: string;
        note?: string;
        visibleToGroups?: boolean;
        autoCheckin?: boolean;
        reminderOffsetMinutes?: number;
      }): Promise<{
        reservation: {
          id: string;
          userId: string;
          festivalId: string;
          tentId: string;
          tentName?: string;
          startAt: string;
          endAt: string | null;
          status: "pending" | "confirmed" | "checked_in" | "cancelled" | "expired";
          note: string | null;
          visibleToGroups: boolean;
          autoCheckin: boolean;
          reminderOffsetMinutes: number;
          reminderSentAt: string | null;
          promptSentAt: string | null;
          processedAt: string | null;
          createdAt: string;
          updatedAt: string | null;
        };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/reservations`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to create reservation");
        }
        return parseJsonResponse(response);
      },

      async update(
        reservationId: string,
        data: {
          startAt?: string;
          endAt?: string | null;
          note?: string | null;
          visibleToGroups?: boolean;
          autoCheckin?: boolean;
          reminderOffsetMinutes?: number;
        },
      ): Promise<{
        reservation: {
          id: string;
          userId: string;
          festivalId: string;
          tentId: string;
          tentName?: string;
          startAt: string;
          endAt: string | null;
          status: "pending" | "confirmed" | "checked_in" | "cancelled" | "expired";
          note: string | null;
          visibleToGroups: boolean;
          autoCheckin: boolean;
          reminderOffsetMinutes: number;
          reminderSentAt: string | null;
          promptSentAt: string | null;
          processedAt: string | null;
          createdAt: string;
          updatedAt: string | null;
        };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "PUT",
          `${baseUrl}/v1/reservations/${reservationId}`,
          {
            method: "PUT",
            headers,
            body: JSON.stringify(data),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to update reservation");
        }
        return parseJsonResponse(response);
      },

      async cancel(reservationId: string): Promise<{
        reservation: { id: string; status: "cancelled" };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/reservations/${reservationId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to cancel reservation");
        }
        return parseJsonResponse(response);
      },

      async checkIn(reservationId: string): Promise<{
        reservation: { id: string; status: "checked_in" };
        attendance?: { id: string; date: string };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/reservations/${reservationId}/checkin`,
          {
            method: "POST",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to check in");
        }
        return parseJsonResponse(response);
      },
    },

    /**
     * Activity Feed API
     */
    activityFeed: {
      async get(query: { festivalId: string; cursor?: string; limit?: number }): Promise<{
        activities: Array<{
          user_id: string;
          festival_id: string;
          activity_type:
            | "beer_count_update"
            | "tent_checkin"
            | "photo_upload"
            | "group_join"
            | "achievement_unlock";
          activity_data: Record<string, unknown>;
          activity_time: string;
          username: string;
          full_name: string;
          avatar_url: string | null;
        }>;
        nextCursor: string | null;
        hasMore: boolean;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ festivalId: query.festivalId });
        if (query.cursor) params.set("cursor", query.cursor);
        if (query.limit) params.set("limit", query.limit.toString());

        const response = await fetchWithLogging("GET", `${baseUrl}/v1/activity-feed?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch activity feed");
        }
        return parseJsonResponse(response);
      },
    },

    /**
     * Notifications API
     */
    notifications: {
      async registerToken(token: string): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/notifications/token`, {
          method: "POST",
          headers,
          body: JSON.stringify({ token }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to register FCM token");
        }
        return parseJsonResponse(response);
      },

      async subscribe(data: {
        email?: string;
        firstName?: string;
        lastName?: string;
        avatar?: string;
      }): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/notifications/subscribe`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to subscribe user");
        }
        return parseJsonResponse(response);
      },

      async enablePush(data: {
        token: string;
        email?: string;
        firstName?: string;
        lastName?: string;
        avatar?: string;
      }): Promise<{
        success: boolean;
        error?: string;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/notifications/enable`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to enable push notifications");
        }
        return parseJsonResponse(response);
      },

      async getPreferences(): Promise<{
        userId: string;
        pushEnabled: boolean | null;
        groupJoinEnabled: boolean | null;
        checkinEnabled: boolean | null;
        remindersEnabled: boolean | null;
        achievementNotificationsEnabled: boolean | null;
        groupNotificationsEnabled: boolean | null;
        dailyReminderEnabled: boolean | null;
        friendPlansEnabled: boolean | null;
        dayStartEnabled: boolean | null;
        createdAt: string;
        updatedAt: string | null;
      } | null> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/notifications/preferences`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch notification preferences");
        }
        return parseJsonResponse(response);
      },

      async updatePreferences(data: {
        pushEnabled?: boolean;
        groupJoinEnabled?: boolean;
        checkinEnabled?: boolean;
        remindersEnabled?: boolean;
        achievementNotificationsEnabled?: boolean;
        groupNotificationsEnabled?: boolean;
        dailyReminderEnabled?: boolean;
        friendPlansEnabled?: boolean;
        dayStartEnabled?: boolean;
      }): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/notifications/preferences`, {
          method: "PUT",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update preferences");
        }
        return parseJsonResponse(response);
      },
    },

    /**
     * Wrapped API
     */
    wrapped: {
      async list(): Promise<GetWrappedFestivalsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/wrapped`, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch your Wrapped festivals");
        }
        return parseJsonResponse(response);
      },

      async get(festivalId: string): Promise<GetWrappedResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/wrapped/${festivalId}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch wrapped data");
        }
        return parseJsonResponse(response);
      },

      /** @deprecated Use get(): its status covers access. */
      async checkAccess(festivalId: string): Promise<WrappedAccessResult> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/wrapped/${festivalId}/access`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to check wrapped access");
        }
        return parseJsonResponse(response);
      },

      async regenerateCache(data?: { festivalId?: string; userId?: string }): Promise<{
        success: boolean;
        regeneratedCount?: number;
        error?: string;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/wrapped/regenerate`, {
          method: "POST",
          headers,
          body: JSON.stringify(data || {}),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to regenerate wrapped cache");
        }
        return parseJsonResponse(response);
      },

      /**
       * URL and auth headers for a card's JPEG; apps download it directly (binary, off the typed client).
       * `version` (the card's fingerprint) keys the URL, so a cached response never outlives the card.
       */
      async shareCardRequest(
        festivalId: string,
        kind: ShareCardKind,
        lang: ShareLang,
        version: string,
      ): Promise<{ url: string; headers: Record<string, string> }> {
        const headers = await getAuthHeaders();
        const authOnly: Record<string, string> = headers.Authorization ? { Authorization: headers.Authorization } : {};
        return {
          url: `${baseUrl}/v1/wrapped/${festivalId}/share-cards/${kind}?lang=${lang}&v=${version}`,
          headers: authOnly,
        };
      },

      personas: {
        async get(): Promise<GetPersonaCollectionResponse> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/wrapped/personas`, { headers });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch your persona collection");
          }
          return parseJsonResponse(response);
        },

        async open(personaId: PersonaId): Promise<OpenPersonaCardResponse> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("POST", `${baseUrl}/v1/wrapped/personas/${personaId}/open`, {
            method: "POST",
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to open the persona card");
          }
          return parseJsonResponse(response);
        },
      },

      shareLinks: {
        async list(festivalId: string, lang: ShareLang): Promise<ListWrappedShareLinksResponse> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/wrapped/${festivalId}/share-links?lang=${lang}`, {
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch share links");
          }
          return parseJsonResponse(response);
        },

        async create(festivalId: string, body: CreateWrappedShareLinkBody): Promise<WrappedShareLink> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("POST", `${baseUrl}/v1/wrapped/${festivalId}/share-links`, {
            method: "POST",
            headers,
            body: JSON.stringify(body),
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to create share link");
          }
          return parseJsonResponse(response);
        },

        async revoke(token: string): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/wrapped/share-links/${token}`, {
            method: "DELETE",
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to stop sharing");
          }
          return parseJsonResponse(response);
        },
      },
    },

    /**
     * Photos API
     */
    photos: {
      async getGlobalSettings(): Promise<{
        userId: string;
        hidePhotosFromAllGroups: boolean;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/photos/settings/global`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch global photo settings");
        }
        return parseJsonResponse(response);
      },

      async updateGlobalSettings(data: {
        hidePhotosFromAllGroups: boolean;
      }): Promise<{ userId: string; hidePhotosFromAllGroups: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/photos/settings/global`, {
          method: "PUT",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update global photo settings");
        }
        return parseJsonResponse(response);
      },

      async getAllGroupSettings(query?: { festivalId?: string }): Promise<{
        settings: Array<{
          userId: string;
          groupId: string;
          groupName: string;
          hidePhotosFromGroup: boolean;
        }>;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.festivalId) params.set("festivalId", query.festivalId);
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/photos/settings/groups?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group photo settings");
        }
        return parseJsonResponse(response);
      },

      async getGroupSettings(groupId: string): Promise<{
        userId: string;
        groupId: string;
        groupName: string;
        hidePhotosFromGroup: boolean;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/photos/settings/groups/${groupId}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group photo settings");
        }
        return parseJsonResponse(response);
      },

      async updateGroupSettings(
        groupId: string,
        data: { hidePhotosFromGroup: boolean },
      ): Promise<{
        userId: string;
        groupId: string;
        hidePhotosFromGroup: boolean;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "PUT",
          `${baseUrl}/v1/photos/settings/groups/${groupId}`,
          {
            method: "PUT",
            headers,
            body: JSON.stringify(data),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to update group photo settings");
        }
        return parseJsonResponse(response);
      },

      async updateVisibility(
        photoId: string,
        visibility: "public" | "private",
      ): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "PUT",
          `${baseUrl}/v1/photos/${photoId}/visibility`,
          {
            method: "PUT",
            headers,
            body: JSON.stringify({ visibility }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to update photo visibility");
        }
        return parseJsonResponse(response);
      },

      async bulkUpdateVisibility(
        photoIds: string[],
        visibility: "public" | "private",
      ): Promise<{ success: boolean; updatedCount: number }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/photos/visibility`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ photoIds, visibility }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update photos visibility");
        }
        return parseJsonResponse(response);
      },

      /**
       * Get a signed upload URL for uploading a photo
       */
      async getUploadUrl(params: {
        festivalId: string;
        attendanceId: string;
        fileName: string;
        fileType: string;
        fileSize: number;
      }): Promise<{
        uploadUrl: string;
        publicUrl: string;
        pictureId: string;
        expiresIn: number;
      }> {
        const headers = await getAuthHeaders();
        const queryParams = new URLSearchParams({
          festivalId: params.festivalId,
          attendanceId: params.attendanceId,
          fileName: params.fileName,
          fileType: params.fileType,
          fileSize: params.fileSize.toString(),
        });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/photos/upload-url?${queryParams}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to get photo upload URL");
        }
        return parseJsonResponse(response);
      },

      /**
       * Confirm that a photo was successfully uploaded
       */
      async confirmUpload(
        pictureId: string,
        body?: { taggedUserIds?: string[] },
      ): Promise<{
        id: string;
        pictureUrl: string;
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/photos/${pictureId}/confirm`,
          {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify(body ?? {}),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to confirm photo upload");
        }
        // API returns { success, picture: { id, url, attendanceId, uploadedAt } }
        // Transform to the expected format
        const result = await parseJsonResponse<{
          success: boolean;
          picture: { id: string; url: string };
        }>(response);
        return {
          id: result.picture.id,
          pictureUrl: result.picture.url,
        };
      },

      /**
       * List user's photos
       */
      async list(festivalId?: string): Promise<{
        photos: Array<{
          id: string;
          pictureUrl: string;
          visibility: "public" | "private";
          createdAt: string;
          attendanceId: string;
        }>;
        total: number;
      }> {
        const headers = await getAuthHeaders();
        const url = festivalId
          ? `${baseUrl}/v1/photos?festivalId=${festivalId}`
          : `${baseUrl}/v1/photos`;
        const response = await fetchWithLogging("GET", url, { headers });
        if (!response.ok) {
          throw new Error("Failed to fetch photos");
        }
        return parseJsonResponse(response);
      },

      /**
       * Delete a photo
       */
      async delete(pictureId: string): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/photos/${pictureId}`, {
          method: "DELETE",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to delete photo");
        }
        return parseJsonResponse(response);
      },
    },

    /**
     * Location API
     */
    location: {
      /**
       * Start a location sharing session
       */
      async startSession(data: {
        festivalId: string;
        durationMinutes?: number;
        initialLocation?: {
          latitude: number;
          longitude: number;
          accuracy?: number;
          timestamp: string;
        };
        /** Visibility: "groups" (all) or "specific" (selected groups) */
        visibility?: "groups" | "specific";
        /** Group IDs to share with when visibility is "specific" */
        groupIds?: string[];
        /** Additive: when true, accepted friends can see this session */
        shareWithFriends?: boolean;
      }): Promise<{
        session: {
          id: string;
          userId: string;
          festivalId: string;
          isActive: boolean;
          startedAt: string;
          expiresAt: string;
          createdAt: string;
          updatedAt: string;
          /** Group IDs this session is shared with (null if all groups) */
          sharedGroupIds?: string[] | null;
        };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/location/sessions`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to start location session");
        }
        return parseJsonResponse(response);
      },

      /**
       * Stop a location sharing session
       */
      async stopSession(sessionId: string): Promise<{
        success: boolean;
        session: {
          id: string;
          userId: string;
          festivalId: string;
          isActive: boolean;
          startedAt: string;
          expiresAt: string;
          createdAt: string;
          updatedAt: string;
          sharedGroupIds?: string[] | null;
        };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/location/sessions/${sessionId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to stop location session");
        }
        return parseJsonResponse(response);
      },

      /**
       * Update location for an active session
       */
      async updateLocation(
        sessionId: string,
        location: {
          latitude: number;
          longitude: number;
          accuracy?: number;
          timestamp: string;
        },
      ): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "PUT",
          `${baseUrl}/v1/location/sessions/${sessionId}`,
          {
            method: "PUT",
            headers,
            body: JSON.stringify({ sessionId, location }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to update location");
        }
        return parseJsonResponse(response);
      },

      /**
       * Get nearby group members
       */
      async getNearbyMembers(query: {
        festivalId: string;
        latitude: number;
        longitude: number;
        radiusMeters?: number;
      }): Promise<{
        members: Array<{
          sessionId: string;
          userId: string;
          username: string;
          fullName: string | null;
          avatarUrl: string | null;
          groupNames: string[];
          lastLocation: {
            latitude: number;
            longitude: number;
            accuracy?: number;
            timestamp: string;
          } | null;
          distance: number | null;
        }>;
        userLocation: {
          latitude: number;
          longitude: number;
          timestamp: string;
        };
        radiusMeters: number;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          festivalId: query.festivalId,
          latitude: query.latitude.toString(),
          longitude: query.longitude.toString(),
        });
        if (query.radiusMeters) params.set("radiusMeters", query.radiusMeters.toString());

        const response = await fetchWithLogging("GET", `${baseUrl}/v1/location/nearby?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch nearby members");
        }
        return parseJsonResponse(response);
      },
    },

    /**
     * Photo Social API (Reactions & Comments)
     */
    photoSocial: {
      async getReactions(
        photoId: string,
        groupId: string,
      ): Promise<{
        reactions: Array<{
          emoji: string;
          count: number;
          users: Array<{
            userId: string;
            username: string;
            avatarUrl: string | null;
          }>;
        }>;
        userReactions: string[];
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ groupId });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/photos/${photoId}/reactions?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch photo reactions");
        }
        return parseJsonResponse(response);
      },

      async addReaction(
        photoId: string,
        groupId: string,
        emoji: string,
      ): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/photos/${photoId}/reactions`,
          {
            method: "POST",
            headers,
            body: JSON.stringify({ groupId, emoji }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to add reaction");
        }
        return parseJsonResponse(response);
      },

      async removeReaction(
        photoId: string,
        groupId: string,
        emoji: string,
      ): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/photos/${photoId}/reactions`,
          {
            method: "DELETE",
            headers,
            body: JSON.stringify({ groupId, emoji }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to remove reaction");
        }
        return parseJsonResponse(response);
      },

      async getComments(
        photoId: string,
        groupId: string,
      ): Promise<{
        comments: Array<{
          id: string;
          userId: string;
          username: string;
          avatarUrl: string | null;
          content: string;
          createdAt: string;
        }>;
      }> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ groupId });
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/photos/${photoId}/comments?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch photo comments");
        }
        return parseJsonResponse(response);
      },

      async addComment(
        photoId: string,
        groupId: string,
        content: string,
      ): Promise<{
        comment: { id: string; content: string; createdAt: string };
      }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/photos/${photoId}/comments`,
          {
            method: "POST",
            headers,
            body: JSON.stringify({ groupId, content }),
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to add comment");
        }
        return parseJsonResponse(response);
      },

      async deleteComment(photoId: string, commentId: string): Promise<{ success: boolean }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/photos/${photoId}/comments/${commentId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to delete comment");
        }
        return parseJsonResponse(response);
      },
    },

    photoTags: {
      async get(photoId: string): Promise<PhotoTagsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/photos/${photoId}/tags`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch photo tags");
        }
        return parseJsonResponse<PhotoTagsResponse>(response);
      },

      async set(photoId: string, userIds: string[]): Promise<PhotoTagsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/photos/${photoId}/tags`, {
          method: "PUT",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ userIds }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to save photo tags");
        }
        return parseJsonResponse<PhotoTagsResponse>(response);
      },

      async listTaggedPhotos(userId: string, festivalId: string): Promise<GetTaggedPhotosResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/profiles/${userId}/tagged-photos?festivalId=${festivalId}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch tagged photos");
        }
        return parseJsonResponse<GetTaggedPhotosResponse>(response);
      },
    },

    /**
     * Group Messages API
     */
    groupMessages: {
      async list(
        groupId: string,
        query?: { limit?: number; cursor?: string },
      ): Promise<GetGroupMessagesResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams();
        if (query?.limit) params.set("limit", query.limit.toString());
        if (query?.cursor) params.set("cursor", query.cursor);

        const response = await fetchWithLogging(
          "GET",
          `${baseUrl}/v1/groups/${groupId}/messages?${params}`,
          { headers },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch group messages");
        }
        return parseJsonResponse<GetGroupMessagesResponse>(response);
      },

      async feed(query: {
        festivalId: string;
        limit?: number;
        cursor?: string;
      }): Promise<GetMessageFeedResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({
          festivalId: query.festivalId,
        });
        if (query.limit) params.set("limit", query.limit.toString());
        if (query.cursor) params.set("cursor", query.cursor);

        const response = await fetchWithLogging("GET", `${baseUrl}/v1/messages/feed?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch message feed");
        }
        return parseJsonResponse<GetMessageFeedResponse>(response);
      },

      async create(data: {
        content: string;
        messageType?: GroupMessageType;
        festivalId: string;
      }): Promise<CreateMessageResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/messages`, {
          method: "POST",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to create message");
        }
        return parseJsonResponse<CreateMessageResponse>(response);
      },

      async update(
        messageId: string,
        data: {
          content?: string;
          messageType?: GroupMessageType;
          pinned?: boolean;
        },
      ): Promise<UpdateGroupMessageResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("PUT", `${baseUrl}/v1/messages/${messageId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to update message");
        }
        return parseJsonResponse<UpdateGroupMessageResponse>(response);
      },

      async delete(messageId: string): Promise<DeleteGroupMessageResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/messages/${messageId}`, {
          method: "DELETE",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to delete message");
        }
        return parseJsonResponse<DeleteGroupMessageResponse>(response);
      },
    },

    /**
     * Friends API
     */
    friends: {
      async list(): Promise<ListFriendsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends`, { headers });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch friends");
        }
        return parseJsonResponse<ListFriendsResponse>(response);
      },

      async getIncomingRequests(): Promise<ListFriendRequestsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends/requests/incoming`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch incoming requests");
        }
        return parseJsonResponse<ListFriendRequestsResponse>(response);
      },

      async getOutgoingRequests(): Promise<ListFriendRequestsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends/requests/outgoing`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch outgoing requests");
        }
        return parseJsonResponse<ListFriendRequestsResponse>(response);
      },

      async getRequestCount(): Promise<FriendRequestCountResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends/requests/count`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch request count");
        }
        return parseJsonResponse<FriendRequestCountResponse>(response);
      },

      async sendRequest(addresseeId: string): Promise<FriendActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("POST", `${baseUrl}/v1/friends/request`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ addresseeId }),
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to send friend request");
        }
        return parseJsonResponse<FriendActionResponse>(response);
      },

      async acceptRequest(requestId: string): Promise<FriendActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/friends/request/${requestId}/accept`,
          {
            method: "POST",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to accept friend request");
        }
        return parseJsonResponse<FriendActionResponse>(response);
      },

      async declineRequest(requestId: string): Promise<FriendActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "POST",
          `${baseUrl}/v1/friends/request/${requestId}/decline`,
          {
            method: "POST",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to decline friend request");
        }
        return parseJsonResponse<FriendActionResponse>(response);
      },

      async cancelRequest(requestId: string): Promise<FriendActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging(
          "DELETE",
          `${baseUrl}/v1/friends/request/${requestId}`,
          {
            method: "DELETE",
            headers,
          },
        );
        if (!response.ok) {
          await extractApiError(response, "Failed to cancel friend request");
        }
        return parseJsonResponse<FriendActionResponse>(response);
      },

      async unfriend(userId: string): Promise<FriendActionResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/friends/${userId}`, {
          method: "DELETE",
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to unfriend");
        }
        return parseJsonResponse<FriendActionResponse>(response);
      },

      async getSuggestions(): Promise<ListFriendSuggestionsResponse> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends/suggestions`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch suggestions");
        }
        return parseJsonResponse<ListFriendSuggestionsResponse>(response);
      },

      async search(query: string): Promise<SearchUsersResponse> {
        const headers = await getAuthHeaders();
        const params = new URLSearchParams({ q: query });
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends/search?${params}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to search users");
        }
        return parseJsonResponse<SearchUsersResponse>(response);
      },

      async getStatus(userId: string): Promise<FriendshipStatusCheck> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/friends/status/${userId}`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to get friendship status");
        }
        return parseJsonResponse<FriendshipStatusCheck>(response);
      },
    },

    /**
     * Admin API
     *
     * Every path here sits behind the requireAdmin middleware, so a non-admin
     * caller gets a 403 ApiError rather than an empty result.
     */
    admin: {
      feedback: {
        async list(query?: { kind?: FeedbackKind; limit?: number }): Promise<ListAdminFeedbackResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams();
          if (query?.kind) {
            params.set("kind", query.kind);
          }
          if (query?.limit !== undefined) {
            params.set("limit", String(query.limit));
          }
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/feedback?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch feedback");
          }
          return parseJsonResponse<ListAdminFeedbackResponse>(response);
        },
      },

      analytics: {
        async overview(query: AnalyticsRangeQuery): Promise<AnalyticsOverviewResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams({ from: query.from, to: query.to });
          if (query.platform) {
            params.set("platform", query.platform);
          }
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/overview?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch analytics overview");
          }
          return parseJsonResponse<AnalyticsOverviewResponse>(response);
        },

        async features(query: AnalyticsRangeQuery): Promise<AnalyticsFeatureUsageResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams({ from: query.from, to: query.to });
          if (query.platform) {
            params.set("platform", query.platform);
          }
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/features?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch feature usage");
          }
          return parseJsonResponse<AnalyticsFeatureUsageResponse>(response);
        },

        async activationFunnel(query: AnalyticsRangeQuery): Promise<AnalyticsFunnelResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams({ from: query.from, to: query.to });
          if (query.platform) {
            params.set("platform", query.platform);
          }
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/activation-funnel?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch activation funnel");
          }
          return parseJsonResponse<AnalyticsFunnelResponse>(response);
        },

        async festivalRetention(): Promise<AnalyticsFestivalRetentionResponse> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/festival-retention`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch festival retention");
          }
          return parseJsonResponse<AnalyticsFestivalRetentionResponse>(response);
        },

        async scorecard(query: AnalyticsScorecardQuery): Promise<AnalyticsScorecardResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams();
          if (query.festivalId) {
            params.set("festivalId", query.festivalId);
          }
          const search = params.toString();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/scorecard${search ? `?${search}` : ""}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch feature scorecard");
          }
          return parseJsonResponse<AnalyticsScorecardResponse>(response);
        },

        async cohorts(): Promise<AnalyticsCohortsResponse> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/cohorts`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch signup cohorts");
          }
          return parseJsonResponse<AnalyticsCohortsResponse>(response);
        },

        async funnelMembers(query: AnalyticsFunnelMembersQuery): Promise<AnalyticsMembersResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams({ from: query.from, to: query.to, step: query.step });
          if (query.platform) {
            params.set("platform", query.platform);
          }
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/funnel/members?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch funnel members");
          }
          return parseJsonResponse<AnalyticsMembersResponse>(response);
        },

        async scorecardMembers(
          query: AnalyticsScorecardMembersQuery,
        ): Promise<AnalyticsMembersResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams({ feature: query.feature, segment: query.segment });
          if (query.festivalId) {
            params.set("festivalId", query.festivalId);
          }
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/scorecard/members?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch scorecard members");
          }
          return parseJsonResponse<AnalyticsMembersResponse>(response);
        },

        async cohortMembers(query: AnalyticsCohortMembersQuery): Promise<AnalyticsMembersResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams({ month: query.month, step: query.step });
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/analytics/cohorts/members?${params}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch cohort members");
          }
          return parseJsonResponse<AnalyticsMembersResponse>(response);
        },
      },

      users: {
        async list(query?: {
          search?: string;
          page?: number;
          limit?: number;
        }): Promise<ListAdminUsersResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams();
          if (query?.search) params.set("search", query.search);
          if (query?.page) params.set("page", query.page.toString());
          if (query?.limit) params.set("limit", query.limit.toString());

          const url = `${baseUrl}/v1/admin/users?${params}`;
          const response = await fetchWithLogging("GET", url, { headers });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch users");
          }
          return parseJsonResponse<ListAdminUsersResponse>(response);
        },

        async get(userId: string): Promise<{ user: AdminUser }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/users/${userId}`, {
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch user");
          }
          return parseJsonResponse<{ user: AdminUser }>(response);
        },

        async updateProfile(
          userId: string,
          data: UpdateAdminUserProfileInput,
        ): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/users/${userId}/profile`,
            { method: "PATCH", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update user profile");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async updateAuth(
          userId: string,
          data: UpdateAdminUserAuthInput,
        ): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/users/${userId}/auth`,
            { method: "PATCH", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update user credentials");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async delete(userId: string): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("DELETE", `${baseUrl}/v1/admin/users/${userId}`, {
            method: "DELETE",
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to delete user");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async listAttendances(userId: string): Promise<{ attendances: AdminAttendance[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/users/${userId}/attendances`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch attendances");
          }
          return parseJsonResponse<{ attendances: AdminAttendance[] }>(response);
        },

        async listGroups(userId: string): Promise<{ groups: AdminUserGroup[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/users/${userId}/groups`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch user groups");
          }
          return parseJsonResponse<{ groups: AdminUserGroup[] }>(response);
        },

        async timeline(
          userId: string,
          query: AnalyticsTimelineQuery,
        ): Promise<AnalyticsTimelineResponse> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams();
          if (query.kind) {
            params.set("kind", query.kind);
          }
          if (query.limit !== undefined) {
            params.set("limit", String(query.limit));
          }
          // The cursor goes back exactly as the API sent it
          if (query.cursorAt && query.cursorKey) {
            params.set("cursorAt", query.cursorAt);
            params.set("cursorKey", query.cursorKey);
          }
          const search = params.toString();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/users/${userId}/timeline${search ? `?${search}` : ""}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch user timeline");
          }
          return parseJsonResponse<AnalyticsTimelineResponse>(response);
        },
      },

      attendances: {
        async update(
          attendanceId: string,
          data: UpdateAdminAttendanceInput,
        ): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/attendances/${attendanceId}`,
            { method: "PATCH", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update attendance");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async delete(attendanceId: string): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "DELETE",
            `${baseUrl}/v1/admin/attendances/${attendanceId}`,
            { method: "DELETE", headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to delete attendance");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async listConsumptions(attendanceId: string): Promise<{ consumptions: Consumption[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/attendances/${attendanceId}/consumptions`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch drinks");
          }
          return parseJsonResponse<{ consumptions: Consumption[] }>(response);
        },

        async addConsumption(
          attendanceId: string,
          data: AddAdminConsumptionInput,
        ): Promise<{ consumption: Consumption }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "POST",
            `${baseUrl}/v1/admin/attendances/${attendanceId}/consumptions`,
            { method: "POST", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to add drink");
          }
          return parseJsonResponse<{ consumption: Consumption }>(response);
        },
      },

      consumptions: {
        async update(
          consumptionId: string,
          data: UpdateAdminConsumptionInput,
        ): Promise<{ consumption: Consumption }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/consumptions/${consumptionId}`,
            { method: "PATCH", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update drink");
          }
          return parseJsonResponse<{ consumption: Consumption }>(response);
        },

        async delete(consumptionId: string): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "DELETE",
            `${baseUrl}/v1/admin/consumptions/${consumptionId}`,
            { method: "DELETE", headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to delete drink");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },
      },

      festivals: {
        async list(): Promise<{ festivals: AdminFestival[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/festivals`, {
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch festivals");
          }
          return parseJsonResponse<{ festivals: AdminFestival[] }>(response);
        },

        async get(festivalId: string): Promise<{ festival: AdminFestival }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/festivals/${festivalId}`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch festival");
          }
          return parseJsonResponse<{ festival: AdminFestival }>(response);
        },

        async create(data: CreateAdminFestivalInput): Promise<{ festival: AdminFestival }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("POST", `${baseUrl}/v1/admin/festivals`, {
            method: "POST",
            headers,
            body: JSON.stringify(data),
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to create festival");
          }
          return parseJsonResponse<{ festival: AdminFestival }>(response);
        },

        async update(
          festivalId: string,
          data: UpdateAdminFestivalInput,
        ): Promise<{ festival: AdminFestival }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/festivals/${festivalId}`,
            { method: "PATCH", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update festival");
          }
          return parseJsonResponse<{ festival: AdminFestival }>(response);
        },

        async getOfficialStats(festivalId: string): Promise<{ stats: AdminFestivalOfficialStats | null }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/festivals/${festivalId}/official-stats`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch official stats");
          }
          return parseJsonResponse<{ stats: AdminFestivalOfficialStats | null }>(response);
        },

        async updateOfficialStats(
          festivalId: string,
          data: UpdateAdminFestivalOfficialStatsInput,
        ): Promise<{ stats: AdminFestivalOfficialStats }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PUT",
            `${baseUrl}/v1/admin/festivals/${festivalId}/official-stats`,
            { method: "PUT", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to save official stats");
          }
          return parseJsonResponse<{ stats: AdminFestivalOfficialStats }>(response);
        },

        async delete(festivalId: string): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "DELETE",
            `${baseUrl}/v1/admin/festivals/${festivalId}`,
            { method: "DELETE", headers },
          );
          if (!response.ok) {
            // A 409 here means the festival still has attendances or groups;
            // extractApiError surfaces the server's message verbatim.
            await extractApiError(response, "Failed to delete festival");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },
      },

      /**
       * Tents, split the way the schema is: `list`/`create`/`update` act on the
       * global catalogue, everything else on one festival's assignments.
       */
      tents: {
        async list(): Promise<{ tents: AdminTent[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/tents`, { headers });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch tents");
          }
          return parseJsonResponse<{ tents: AdminTent[] }>(response);
        },

        async create(data: CreateAdminTentInput): Promise<{ tent: AdminTent }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("POST", `${baseUrl}/v1/admin/tents`, {
            method: "POST",
            headers,
            body: JSON.stringify(data),
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to create tent");
          }
          return parseJsonResponse<{ tent: AdminTent }>(response);
        },

        async update(tentId: string, data: UpdateAdminTentInput): Promise<{ tent: AdminTent }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("PATCH", `${baseUrl}/v1/admin/tents/${tentId}`, {
            method: "PATCH",
            headers,
            body: JSON.stringify(data),
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to update tent");
          }
          return parseJsonResponse<{ tent: AdminTent }>(response);
        },

        async forFestival(
          festivalId: string,
        ): Promise<{ tents: AdminFestivalTent[]; stats: AdminFestivalTentStats }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch festival tents");
          }
          return parseJsonResponse<{ tents: AdminFestivalTent[]; stats: AdminFestivalTentStats }>(
            response,
          );
        },

        async availableFor(festivalId: string): Promise<{ tents: AdminTent[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents/available`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch available tents");
          }
          return parseJsonResponse<{ tents: AdminTent[] }>(response);
        },

        async addToFestival(
          festivalId: string,
          data: AddAdminFestivalTentInput,
        ): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "POST",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents`,
            { method: "POST", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to add tent to festival");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async addAllToFestival(
          festivalId: string,
          data: AddAllAdminFestivalTentsInput,
        ): Promise<{ added: number }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "POST",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents/all`,
            { method: "POST", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to add tents to festival");
          }
          return parseJsonResponse<{ added: number }>(response);
        },

        async copyToFestival(
          festivalId: string,
          data: CopyAdminFestivalTentsInput,
        ): Promise<{ copied: number }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "POST",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents/copy`,
            { method: "POST", headers, body: JSON.stringify(data) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to copy tents");
          }
          return parseJsonResponse<{ copied: number }>(response);
        },

        async setPrice(
          festivalId: string,
          tentId: string,
          beerPrice: number | null,
        ): Promise<{ tent: AdminFestivalTent }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents/${tentId}`,
            { method: "PATCH", headers, body: JSON.stringify({ beer_price: beerPrice }) },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update tent price");
          }
          return parseJsonResponse<{ tent: AdminFestivalTent }>(response);
        },

        async removeFromFestival(
          festivalId: string,
          tentId: string,
        ): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "DELETE",
            `${baseUrl}/v1/admin/festivals/${festivalId}/tents/${tentId}`,
            { method: "DELETE", headers },
          );
          if (!response.ok) {
            // A 409 here means people have visited the tent at this festival.
            await extractApiError(response, "Failed to remove tent from festival");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },
      },

      groups: {
        async list(): Promise<{ groups: AdminGroup[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/groups`, { headers });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch groups");
          }
          return parseJsonResponse<{ groups: AdminGroup[] }>(response);
        },

        async get(groupId: string): Promise<{ group: AdminGroup }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/groups/${groupId}`, {
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch group");
          }
          return parseJsonResponse<{ group: AdminGroup }>(response);
        },

        async update(groupId: string, data: UpdateAdminGroupInput): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "PATCH",
            `${baseUrl}/v1/admin/groups/${groupId}`,
            {
              method: "PATCH",
              headers,
              body: JSON.stringify(data),
            },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to update group");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async delete(groupId: string): Promise<{ success: boolean }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "DELETE",
            `${baseUrl}/v1/admin/groups/${groupId}`,
            { method: "DELETE", headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to delete group");
          }
          return parseJsonResponse<{ success: boolean }>(response);
        },

        async listMembers(groupId: string): Promise<{ members: AdminGroupMember[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "GET",
            `${baseUrl}/v1/admin/groups/${groupId}/members`,
            { headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch group members");
          }
          return parseJsonResponse<{ members: AdminGroupMember[] }>(response);
        },
      },

      async listWinningCriteria(): Promise<{ criteria: WinningCriterion[] }> {
        const headers = await getAuthHeaders();
        const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/winning-criteria`, {
          headers,
        });
        if (!response.ok) {
          await extractApiError(response, "Failed to fetch winning criteria");
        }
        return parseJsonResponse<{ criteria: WinningCriterion[] }>(response);
      },

      location: {
        async listSessions(query?: {
          festivalId?: string;
          userId?: string;
          includeExpired?: boolean;
        }): Promise<{ sessions: AdminLocationSession[] }> {
          const headers = await getAuthHeaders();
          const params = new URLSearchParams();
          if (query?.festivalId) params.set("festivalId", query.festivalId);
          if (query?.userId) params.set("userId", query.userId);
          if (query?.includeExpired) params.set("includeExpired", "true");

          const url = `${baseUrl}/v1/admin/location/sessions?${params}`;
          const response = await fetchWithLogging("GET", url, { headers });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch location sessions");
          }
          return parseJsonResponse<{ sessions: AdminLocationSession[] }>(response);
        },

        async forceStopSession(sessionId: string): Promise<{
          success: boolean;
          session: {
            id: string;
            userId: string;
            festivalId: string;
            isActive: boolean;
            startedAt: string;
            expiresAt: string;
          };
        }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "DELETE",
            `${baseUrl}/v1/admin/location/sessions/${sessionId}`,
            { method: "DELETE", headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to stop location session");
          }
          return parseJsonResponse<{
            success: boolean;
            session: {
              id: string;
              userId: string;
              festivalId: string;
              isActive: boolean;
              startedAt: string;
              expiresAt: string;
            };
          }>(response);
        },

        async cleanupExpiredSessions(): Promise<{ success: boolean; cleanedCount: number }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging(
            "POST",
            `${baseUrl}/v1/admin/location/sessions/cleanup`,
            { method: "POST", headers },
          );
          if (!response.ok) {
            await extractApiError(response, "Failed to cleanup expired sessions");
          }
          return parseJsonResponse<{ success: boolean; cleanedCount: number }>(response);
        },
      },

      wrappedCache: {
        /**
         * Lists the cached Wrapped entries. Regeneration is not here: it lives
         * on `wrapped.regenerateCache`, which predates the admin namespace.
         */
        async list(): Promise<{ entries: AdminWrappedCacheEntry[] }> {
          const headers = await getAuthHeaders();
          const response = await fetchWithLogging("GET", `${baseUrl}/v1/admin/wrapped-cache`, {
            headers,
          });
          if (!response.ok) {
            await extractApiError(response, "Failed to fetch wrapped cache");
          }
          return parseJsonResponse<{ entries: AdminWrappedCacheEntry[] }>(response);
        },
      },
    },
  };
}

/** Type of the typed API client */
export type TypedApiClient = ReturnType<typeof createTypedApiClient>;
