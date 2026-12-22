import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
  GameContextResponseSchema,
  GroupGameLeaderboardResponseSchema,
  GroupIdParamSchema,
  SubmitGameScoreResponseSchema,
  SubmitGameScoreSchema,
} from "@prostcounter/shared";

import { ApiErrorSchema } from "../lib/error-response";
import type { AuthContext } from "../middleware/auth";
import { ForbiddenError, NotFoundError } from "../middleware/error";
import { SupabaseGameScoreRepository, SupabaseGroupRepository } from "../repositories/supabase";

// Game scores never count as drinking: no evaluateAfterWrite in this file.
const app = new OpenAPIHono<AuthContext>();

// GET /game/context - What the game needs to know about the player
const gameContextRoute = createRoute({
  method: "get",
  path: "/game/context",
  tags: ["game"],
  summary: "Get the player's game context",
  description: "Returns the player's id and their best Beer-Garden Rush score per board",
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
  description: "Returns the all-time Beer-Garden Rush boards of the group's members",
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

export default app;
