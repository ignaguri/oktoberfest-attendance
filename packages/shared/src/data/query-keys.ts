/**
 * Query key factory for consistent cache key generation across web and mobile apps
 *
 * This class ensures all components use the same key format for the same data,
 * enabling proper cache sharing and invalidation patterns.
 */
export class QueryKeys {
  // Festival-related queries
  static festivals = () => ["festivals"] as const;
  static festival = (id: string) => ["festival", id] as const;
  static activeFestival = () => ["festival", "active"] as const;

  // User-related queries
  static user = () => ["user"] as const;
  static profile = (userId?: string) => ["profile", userId ?? "current"] as const;
  static userStats = (userId: string, festivalId: string) =>
    ["user", userId, "stats", festivalId] as const;

  // Attendance queries
  static attendances = (festivalId: string) => ["attendances", festivalId] as const;
  static attendance = (id: string) => ["attendance", id] as const;
  static attendanceByDate = (festivalId: string, date: string) =>
    ["attendanceByDate", festivalId, date] as const;

  // Consumption queries
  static consumptions = (festivalId: string, date: string) =>
    ["consumptions", festivalId, date] as const;
  static consumption = (id: string) => ["consumption", id] as const;

  // Group queries
  static groups = (festivalId: string) => ["groups", festivalId] as const;
  static group = (id: string) => ["group", id] as const;
  static groupMembers = (groupId: string) => ["group", groupId, "members"] as const;
  static groupStats = (groupId: string, festivalId: string) =>
    ["group", groupId, "stats", festivalId] as const;
  static userGroups = (userId: string, festivalId: string) =>
    ["user", userId, "groups", festivalId] as const;
  static groupSearch = (name: string, festivalId: string) =>
    ["groups", "search", name, festivalId] as const;
  /** Prefix covering every cached group search, for invalidation. */
  static groupSearchAll = () => ["groups", "search"] as const;
  static groupJoinRequestsIncoming = () => ["groups", "join-requests", "incoming"] as const;
  static groupInvitationsIncoming = () => ["groups", "invitations", "incoming"] as const;
  static groupInvitationsSent = (groupId: string) =>
    ["group", groupId, "invitations", "sent"] as const;
  static invitableUsers = (groupId: string, query: string) =>
    ["group", groupId, "invitable-users", query] as const;
  /** Prefix covering every cached invitable-user search for a group, for invalidation. */
  static invitableUsersAll = (groupId: string) =>
    ["group", groupId, "invitable-users"] as const;
  static groupGallery = (groupId: string) => ["group", groupId, "gallery"] as const;
  static carryOverCandidates = (festivalId: string) =>
    ["groups", "carry-over-candidates", festivalId] as const;
  static groupMessages = (groupId: string) => ["group-messages", groupId] as const;
  static messageFeed = (festivalId: string) => ["message-feed", festivalId] as const;

  // Leaderboard queries
  static globalLeaderboard = (criteriaId: number, festivalId: string) =>
    ["leaderboard", "global", criteriaId, festivalId] as const;
  static groupLeaderboard = (groupId: string, criteriaId: number, festivalId: string) =>
    ["leaderboard", "group", groupId, criteriaId, festivalId] as const;

  // Game queries
  static gameContext = () => ["game", "context"] as const;
  static gameConnections = () => ["game", "connections"] as const;
  static groupGameLeaderboard = (groupId: string) => ["game", "group", groupId] as const;
  /** Prefix covering every group's game boards, for invalidation after a new best. */
  static groupGameLeaderboardAll = () => ["game", "group"] as const;

  // Notification queries
  static notifications = () => ["notifications"] as const;
  static notificationPreferences = (userId: string) =>
    ["notifications", "preferences", userId] as const;

  // Achievement queries
  static achievements = () => ["achievements"] as const;
  static userAchievements = (userId: string, festivalId: string) =>
    ["achievements", "user", userId, festivalId] as const;
  static pendingUnlocks = () => ["achievements", "pending"] as const;

  // Activity feed queries
  static activityFeed = (festivalId: string) => ["activity-feed", festivalId] as const;

  // Location sharing queries
  static locationSharingPreferences = (festivalId: string) =>
    ["location-sharing", "preferences", festivalId] as const;
  static nearbyGroupMembers = (festivalId: string, radiusMeters: number) =>
    ["location-sharing", "nearby", festivalId, radiusMeters] as const;
  static activeLocation = (festivalId: string) =>
    ["location-sharing", "active", festivalId] as const;

  // Tent queries
  static tents = (festivalId: string) => ["tents", festivalId] as const;
  static allTents = () => ["tents", "all"] as const;
  /** Prefix covering every user-facing tent list, for admin tent writes. */
  static tentsAll = () => ["tents"] as const;
  static festivalTents = (festivalId: string) => ["festival-tents", festivalId] as const;
  static tentStats = (festivalId: string) => ["tent-stats", festivalId] as const;

  // Wrapped queries
  static wrapped = (festivalId: string) => ["wrapped", festivalId] as const;
  static wrappedFestivals = () => ["wrapped", "festivals"] as const;
  /** Under the wrappedAll prefix on purpose: a regeneration can change personas. */
  static wrappedPersonas = () => ["wrapped", "personas"] as const;
  /** Prefix covering every Wrapped read, for invalidation after a regeneration. */
  static wrappedAll = () => ["wrapped"] as const;
  static wrappedShareLinks = (festivalId: string, lang: string) =>
    ["wrapped-share-links", festivalId, lang] as const;

  // Calendar queries
  static personalCalendar = (festivalId: string) => ["calendar", "personal", festivalId] as const;
  static groupCalendar = (groupId: string) => ["calendar", "group", groupId] as const;

  // Reservation queries
  static reservations = (festivalId: string) => ["reservations", festivalId] as const;
  static reservation = (id: string) => ["reservation", id] as const;

  // Day plan queries
  static dayPlans = (festivalId: string) => ["day-plans", festivalId] as const;
  static friendsGoing = (festivalId: string) => ["friends-going", festivalId] as const;
  static planCompanionOptions = (festivalId: string) =>
    ["plan-companion-options", festivalId] as const;
  static friendsWent = (festivalId: string, date: string) =>
    ["friends-went", festivalId, date] as const;

  // Profile queries
  static tutorialStatus = () => ["tutorial-status"] as const;
  static missingProfileFields = () => ["missing-profile-fields"] as const;
  static highlights = (festivalId: string) => ["highlights", festivalId] as const;
  static publicProfile = (userId: string, festivalId?: string) =>
    ["public-profile", userId, festivalId ?? "no-festival"] as const;
  static profileDetail = (userId: string, festivalId?: string) =>
    ["profile-detail", userId, festivalId ?? "no-festival"] as const;
  static profileDays = (userId: string, festivalId: string) =>
    ["profile-days", userId, festivalId] as const;
  // Friendship decides what these two carry, so a change in either direction has
  // to drop every cached copy: they hold history and tent visits that the viewer
  // may no longer be allowed to see.
  static profileDetailAll = () => ["profile-detail"] as const;
  static profileDaysAll = () => ["profile-days"] as const;

  // Photo social queries
  static photoReactions = (photoId: string, groupId: string) =>
    ["photo-reactions", photoId, groupId] as const;
  static photoComments = (photoId: string, groupId: string) =>
    ["photo-comments", photoId, groupId] as const;
  static photoTags = (photoId: string) => ["photo-tags", photoId] as const;
  static taggedPhotos = (userId: string, festivalId: string) =>
    ["tagged-photos", userId, festivalId] as const;

  // Friend queries
  static friends = () => ["friends"] as const;
  static friendRequestsIncoming = () => ["friends", "requests", "incoming"] as const;
  static friendRequestsOutgoing = () => ["friends", "requests", "outgoing"] as const;
  static friendRequestCount = () => ["friends", "requests", "count"] as const;
  static friendSuggestions = () => ["friends", "suggestions"] as const;
  static friendSearch = (query: string) => ["friends", "search", query] as const;
  /** Prefix covering every cached search query, for invalidation. */
  static friendSearchAll = () => ["friends", "search"] as const;
  static friendshipStatus = (userId: string) => ["friends", "status", userId] as const;
  /** Prefix covering every cached status, for mutations that only know a friendship id. */
  static friendshipStatusAll = () => ["friends", "status"] as const;

  // Crowd report queries
  static crowdStatus = (festivalId: string) => ["crowd-status", festivalId] as const;
  static tentCrowdReports = (tentId: string, festivalId: string) =>
    ["crowd-reports", tentId, festivalId] as const;

  // Admin queries
  /**
   * Keyed by page size as well as page number: page 2 of 50 and page 2 of 20
   * are different slices of the directory, and sharing one entry would serve
   * whichever landed first to both.
   */
  static adminUsers = (search?: string, page?: number, limit?: number) =>
    ["admin", "users", search ?? "", page ?? 1, limit ?? 50] as const;
  /** Prefix covering every cached user page, for invalidation after a mutation. */
  static adminUsersAll = () => ["admin", "users"] as const;
  static adminUser = (userId: string) => ["admin", "user", userId] as const;
  static adminUserAttendances = (userId: string) => ["admin", "user-attendances", userId] as const;
  /** Prefix covering every cached attendance list. */
  static adminUserAttendancesAll = () => ["admin", "user-attendances"] as const;
  static adminUserGroups = (userId: string) => ["admin", "user-groups", userId] as const;
  static adminAttendanceConsumptions = (attendanceId: string) =>
    ["admin", "attendance-consumptions", attendanceId] as const;
  /** Prefix covering every cached day's drinks. */
  static adminAttendanceConsumptionsAll = () => ["admin", "attendance-consumptions"] as const;
  static adminFestivals = () => ["admin", "festivals"] as const;
  static adminFestival = (festivalId: string) => ["admin", "festival", festivalId] as const;
  /**
   * Prefix covering every cached festival detail.
   *
   * Activating one festival deactivates the others server-side, so invalidating
   * only the edited row leaves the previously active festival's cached copy
   * still showing its Active badge.
   */
  static adminFestivalAll = () => ["admin", "festival"] as const;
  static adminFestivalOfficialStats = (festivalId: string) =>
    ["admin", "festival", festivalId, "official-stats"] as const;
  static adminGroups = () => ["admin", "groups"] as const;
  static adminGroup = (groupId: string) => ["admin", "group", groupId] as const;
  static adminGroupMembers = (groupId: string) => ["admin", "group", groupId, "members"] as const;
  static adminWinningCriteria = () => ["admin", "winning-criteria"] as const;
  static adminTents = () => ["admin", "tents"] as const;
  static adminFestivalTents = (festivalId: string) =>
    ["admin", "festival", festivalId, "tents"] as const;
  static adminFestivalTentsAvailable = (festivalId: string) =>
    ["admin", "festival", festivalId, "tents-available"] as const;
  static adminLocationSessions = (filters?: {
    festivalId?: string;
    userId?: string;
    includeExpired?: boolean;
  }) =>
    [
      "admin",
      "location-sessions",
      filters?.festivalId ?? null,
      filters?.userId ?? null,
      filters?.includeExpired ?? false,
    ] as const;
  /** Prefix covering every cached session list, for invalidation after a mutation. */
  static adminLocationSessionsAll = () => ["admin", "location-sessions"] as const;
  static adminWrappedCache = () => ["admin", "wrapped-cache"] as const;
  static adminAnalyticsOverview = (from: string, to: string, platform?: string) =>
    ["admin", "analytics", "overview", from, to, platform ?? null] as const;
  static adminAnalyticsFeatures = (from: string, to: string, platform?: string) =>
    ["admin", "analytics", "features", from, to, platform ?? null] as const;
  static adminAnalyticsActivationFunnel = (from: string, to: string, platform?: string) =>
    ["admin", "analytics", "activation-funnel", from, to, platform ?? null] as const;
  static adminAnalyticsFestivalRetention = () =>
    ["admin", "analytics", "festival-retention"] as const;
  static adminAnalyticsScorecard = (festivalId?: string) =>
    ["admin", "analytics", "scorecard", festivalId ?? null] as const;
  static adminAnalyticsCohorts = () => ["admin", "analytics", "cohorts"] as const;
  static adminAnalyticsFunnelMembers = (
    from: string,
    to: string,
    platform: string | undefined,
    step: string,
  ) => ["admin", "analytics", "funnel-members", from, to, platform ?? null, step] as const;
  static adminAnalyticsScorecardMembers = (
    festivalId: string | undefined,
    feature: string,
    segment: string,
  ) => ["admin", "analytics", "scorecard-members", festivalId ?? null, feature, segment] as const;
  static adminAnalyticsCohortMembers = (month: string, step: string) =>
    ["admin", "analytics", "cohort-members", month, step] as const;
  static adminUserTimeline = (userId: string, kind: string) =>
    ["admin", "user-timeline", userId, kind] as const;
  static adminFeedback = (kind?: string) => ["admin", "feedback", kind ?? "all"] as const;
  /** Prefix covering every cached feedback list, for invalidation after a submission. */
  static adminFeedbackAll = () => ["admin", "feedback"] as const;

  // Feedback
  static dayFeedbackPrompt = () => ["feedback", "day-prompt"] as const;

  // Miscellaneous
  static winningCriterias = () => ["winning-criterias"] as const;
}
