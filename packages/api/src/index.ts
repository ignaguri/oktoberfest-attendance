import { OpenAPIHono } from "@hono/zod-openapi";

import { getAppVersions } from "./lib/app-version";
import { authMiddleware } from "./middleware/auth";
import { errorHandler } from "./middleware/error";
import { loggerMiddleware } from "./middleware/logger";
import { requireAdmin } from "./middleware/require-admin";
// Import routes
import achievementRoute from "./routes/achievement.route";
import adminRoute from "./routes/admin.route";
import adminAnalyticsRoute from "./routes/admin-analytics.route";
import adminOfficialStatsRoute from "./routes/admin-official-stats.route";
import activityFeedRoute from "./routes/activity-feed.route";
import attendanceRoute from "./routes/attendance.route";
import calendarRoute from "./routes/calendar.route";
import consumptionRoute from "./routes/consumption.route";
import crowdReportRoute from "./routes/crowd-report.route";
import liveActivityRoute from "./routes/live-activity.route";
import dayPlanRoute from "./routes/day-plan.route";
import eventsRoute from "./routes/events.route";
import feedbackRoute from "./routes/feedback.route";
import festivalRoute from "./routes/festival.route";
import friendRoute from "./routes/friend.route";
import friendsWentRoute from "./routes/friends-went.route";
import gameRoute from "./routes/game.route";
import gameAppRoute from "./routes/game-app.route";
import groupRoute from "./routes/group.route";
import groupInvitationRoute from "./routes/group-invitation.route";
import groupJoinRequestRoute from "./routes/group-join-request.route";
import groupMessageRoute from "./routes/group-message.route";
import leaderboardRoute from "./routes/leaderboard.route";
import locationRoute from "./routes/location.route";
import notificationRoute from "./routes/notification.route";
import photoRoute from "./routes/photo.route";
import photoSocialRoute from "./routes/photo-social.route";
import photoTagRoute from "./routes/photo-tag.route";
import profileRoute from "./routes/profile.route";
import publicWrappedShareRoute from "./routes/public-wrapped-share.route";
import reservationRoute from "./routes/reservation.route";
import tentRoute from "./routes/tent.route";
import wrappedRoute from "./routes/wrapped.route";
import wrappedShareRoute from "./routes/wrapped-share.route";

// Create the main Hono app with OpenAPI support
export const app = new OpenAPIHono();

// Register global error handler
app.onError(errorHandler);

// Register global logger middleware (logs all requests)
app.use("*", loggerMiddleware);

// Health check endpoint (public)
app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Public (like /health): checked from the sign-in screen before any session
// exists. Off the OpenAPI spec too -- the generated client always attaches a
// bearer token. Cached since the payload is a compile-time constant.
app.get("/app-version", (c) => {
  c.header("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return c.json(getAppVersions());
});

// Public: images of Wrapped share links, fetched by link previews and the teaser page.
app.route("/public", publicWrappedShareRoute);

// The Biergarten Rush apps, with a key of their own instead of a session.
app.route("/game-app", gameAppRoute);

// Mount API v1 routes with authentication
const apiV1 = new OpenAPIHono();

// Apply authentication middleware to all v1 routes
apiV1.use("*", authMiddleware);

// Every /admin/* path is admin-only. Guarding by prefix rather than per handler
// means a newly added admin route is protected by default instead of by memory.
apiV1.use("/admin/*", requireAdmin);

// Mount route handlers
apiV1.route("/", consumptionRoute);
apiV1.route("/", attendanceRoute);
apiV1.route("/", calendarRoute);
apiV1.route("/", festivalRoute);
apiV1.route("/", tentRoute);
apiV1.route("/", friendRoute);
// Before groupRoute: its GET /groups/{id} would swallow /groups/join-requests/incoming
apiV1.route("/", groupJoinRequestRoute);
// Same reason: /groups/invitations/incoming must not be read as a group id
apiV1.route("/", groupInvitationRoute);
apiV1.route("/", groupRoute);
apiV1.route("/", groupMessageRoute);
apiV1.route("/", leaderboardRoute);
apiV1.route("/", gameRoute);
apiV1.route("/", achievementRoute);
apiV1.route("/", notificationRoute);
apiV1.route("/", wrappedShareRoute);
apiV1.route("/", wrappedRoute);
apiV1.route("/", reservationRoute);
apiV1.route("/", dayPlanRoute);
apiV1.route("/", friendsWentRoute);
apiV1.route("/", locationRoute);
apiV1.route("/", photoRoute);
apiV1.route("/", photoSocialRoute);
apiV1.route("/", photoTagRoute);
apiV1.route("/", profileRoute);
apiV1.route("/", activityFeedRoute);
apiV1.route("/", crowdReportRoute);
apiV1.route("/", liveActivityRoute);
apiV1.route("/", feedbackRoute);
apiV1.route("/", eventsRoute);
apiV1.route("/", adminRoute);
apiV1.route("/", adminOfficialStatsRoute);
apiV1.route("/", adminAnalyticsRoute);

// Mount v1 routes under /v1 prefix
app.route("/v1", apiV1);

// OpenAPI documentation endpoint
app.doc("/openapi.json", {
  openapi: "3.1.0",
  info: {
    title: "ProstCounter API",
    version: "0.1.0",
    description: "API for ProstCounter - Oktoberfest attendance tracking",
  },
  servers: [
    {
      url: "http://localhost:3008/api",
      description: "Local development",
    },
    {
      url: "https://prostcounter.vercel.app/api",
      description: "Production",
    },
  ],
});

export type App = typeof app;
