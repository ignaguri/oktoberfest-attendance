import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
  CreateGameConnectCodeResponseSchema,
  CreateGameConnectCodeSchema,
  GameConnectionIdParamSchema,
  GameConnectionsResponseSchema,
  GameContextResponseSchema,
  GroupGameLeaderboardResponseSchema,
  GroupIdParamSchema,
  SubmitGameScoreResponseSchema,
  SubmitGameScoreSchema,
} from "@prostcounter/shared";
import { gameReturnUrl } from "@prostcounter/shared/game";

import { ApiErrorSchema } from "../lib/error-response";
import type { AuthContext } from "../middleware/auth";
import { ConflictError, ForbiddenError, NotFoundError } from "../middleware/error";
import {
  SupabaseGameConnectionRepository,
  SupabaseGameScoreRepository,
  SupabaseGroupRepository,
} from "../repositories/supabase";

// Game scores never count as drinking: no evaluateAfterWrite in this file.
const app = new OpenAPIHono<AuthContext>();

// GET /game/context - What the game needs to know about the player
const gameContextRoute = createRoute({
  method: "get",
  path: "/game/context",
  tags: ["game"],
  summary: "Get the player's game context",
  description: "Returns the player's id and their best Biergarten Rush score per board",
  responses: {
    200: {
      description: "Game context retrieved successfully",
      content: {
        "application/json": {
          schema: GameContextResponseSchema,
        },
      },
    },
    401: {
      description: "Unauthorized",
      content: {
        "application/json": {
          schema: ApiErrorSchema,
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
});

app.openapi(gameContextRoute, async (c) => {
  const user = c.var.user;
  const gameScoreRepo = new SupabaseGameScoreRepository(c.var.supabase);
  const bests = await gameScoreRepo.getBests(user.id);

  return c.json({ playerId: user.id, bests }, 200);
});

// POST /game/scores - Save a finished run
const submitGameScoreRoute = createRoute({
  method: "post",
  path: "/game/scores",
  tags: ["game"],
  summary: "Submit a game score",
  description: "Saves the score if it beats the player's best on that board",
  request: {
    body: {
      content: {
        "application/json": {
          schema: SubmitGameScoreSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Score accepted, whether or not it was a new best",
      content: {
        "application/json": {
          schema: SubmitGameScoreResponseSchema,
        },
      },
    },
    400: {
      description: "Invalid score",
      content: {
        "application/json": {
          schema: ApiErrorSchema,
        },
      },
    },
    401: {
      description: "Unauthorized",
      content: {
        "application/json": {
          schema: ApiErrorSchema,
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
});

app.openapi(submitGameScoreRoute, async (c) => {
  const gameScoreRepo = new SupabaseGameScoreRepository(c.var.supabase);
  await gameScoreRepo.submit(c.req.valid("json"));

  return c.json({ success: true }, 200);
});

// GET /groups/:id/game-leaderboard - All-time game boards of a group
const groupGameLeaderboardRoute = createRoute({
  method: "get",
  path: "/groups/{id}/game-leaderboard",
  tags: ["game"],
  summary: "Get a group's game boards",
  description: "Returns the all-time Biergarten Rush boards of the group's members",
  request: {
    params: GroupIdParamSchema,
  },
  responses: {
    200: {
      description: "Game boards retrieved successfully",
      content: {
        "application/json": {
          schema: GroupGameLeaderboardResponseSchema,
        },
      },
    },
    401: {
      description: "Unauthorized",
      content: {
        "application/json": {
          schema: ApiErrorSchema,
        },
      },
    },
    403: {
      description: "Forbidden - Not a group member",
      content: {
        "application/json": {
          schema: ApiErrorSchema,
        },
      },
    },
    404: {
      description: "Group not found",
      content: {
        "application/json": {
          schema: ApiErrorSchema,
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
});

app.openapi(groupGameLeaderboardRoute, async (c) => {
  const user = c.var.user;
  const supabase = c.var.supabase;
  const { id } = c.req.valid("param");

  const groupRepo = new SupabaseGroupRepository(supabase);
  const group = await groupRepo.findById(id);

  if (!group) {
    throw new NotFoundError("Group not found");
  }

  const isMember = await groupRepo.isMember(id, user.id);
  if (!isMember) {
    throw new ForbiddenError("You are not a member of this group");
  }

  const gameScoreRepo = new SupabaseGameScoreRepository(supabase);
  const boards = await gameScoreRepo.getForGroup(id);

  return c.json({ boards }, 200);
});

// POST /game/connect-codes - Say yes to connecting a Biergarten Rush app
const createConnectCodeRoute = createRoute({
  method: "post",
  path: "/game/connect-codes",
  tags: ["game"],
  summary: "Allow a Biergarten Rush app to save scores to this account",
  description: "Returns a one-time code, and the link that takes it back to the game",
  request: {
    body: { content: { "application/json": { schema: CreateGameConnectCodeSchema } } },
  },
  responses: {
    200: {
      description: "Code created",
      content: { "application/json": { schema: CreateGameConnectCodeResponseSchema } },
    },
    400: {
      description: "Not a link the game made",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
    401: {
      description: "Unauthorized",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
    409: {
      description: "The link is used up: someone else's, or too many wrong codes",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
  security: [{ bearerAuth: [] }],
});

app.openapi(createConnectCodeRoute, async (c) => {
  const repo = new SupabaseGameConnectionRepository(c.var.supabase);
  const code = await repo.createCode(c.req.valid("json"));
  if (!code) {
    throw new ConflictError("This link is used up");
  }

  return c.json({ code, returnUrl: gameReturnUrl(code) }, 200);
});

// GET /game/connections - The player's connected apps
const listConnectionsRoute = createRoute({
  method: "get",
  path: "/game/connections",
  tags: ["game"],
  summary: "List the connected Biergarten Rush apps",
  description: "Returns the player's connected games, the last used one first",
  responses: {
    200: {
      description: "Connections retrieved successfully",
      content: { "application/json": { schema: GameConnectionsResponseSchema } },
    },
    401: {
      description: "Unauthorized",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
  security: [{ bearerAuth: [] }],
});

app.openapi(listConnectionsRoute, async (c) => {
  const repo = new SupabaseGameConnectionRepository(c.var.supabase);
  return c.json({ connections: await repo.list() }, 200);
});

// DELETE /game/connections/:id - Disconnect one
const removeConnectionRoute = createRoute({
  method: "delete",
  path: "/game/connections/{id}",
  tags: ["game"],
  summary: "Disconnect a Biergarten Rush app",
  description: "Its key stops working; the scores stay",
  request: { params: GameConnectionIdParamSchema },
  responses: {
    204: { description: "Disconnected, or it already was" },
    401: {
      description: "Unauthorized",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
  security: [{ bearerAuth: [] }],
});

app.openapi(removeConnectionRoute, async (c) => {
  const repo = new SupabaseGameConnectionRepository(c.var.supabase);
  await repo.remove(c.req.valid("param").id);
  return c.body(null, 204);
});

export default app;
