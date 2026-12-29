import type { Database } from "@prostcounter/db";
import type {
  GameBests,
  GameBoard,
  GameLeaderboardEntry,
  SubmitGameScoreInput,
} from "@prostcounter/shared";
import type { SupabaseClient } from "@supabase/supabase-js";

import { DatabaseError } from "../../middleware/error";
import type { IGameScoreRepository } from "../interfaces";

/** Postgres can't say that a view's columns are never null, so they're typed as if. */
type NeverNull<Row> = { [Column in keyof Row]: NonNullable<Row[Column]> };

/** Runs as the caller: RLS limits reads to themselves and their group mates. */
export class SupabaseGameScoreRepository implements IGameScoreRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getBests(userId: string): Promise<GameBests> {
    const { data, error } = await this.supabase
      .from("v_game_bests")
      .select("board, garden, points")
      .eq("user_id", userId);

    if (error) {
      throw new DatabaseError(`Failed to fetch game bests: ${error.message}`);
    }

    const bests: GameBests = {};
    for (const { board, garden, points } of data as NeverNull<(typeof data)[number]>[]) {
      bests[board as GameBoard] = { garden, points };
    }
    return bests;
  }

  async submit(score: SubmitGameScoreInput): Promise<void> {
    const { error } = await this.supabase.rpc("submit_game_score", {
      p_board: score.board,
      p_garden: score.garden,
      p_points: score.points,
    });

    if (error) {
      throw new DatabaseError(`Failed to save game score: ${error.message}`);
    }
  }

  async getForGroup(groupId: string): Promise<Record<GameBoard, GameLeaderboardEntry[]>> {
    const { data, error } = await this.supabase
      .from("v_game_bests")
      .select(
        `
        user_id, board, garden, points,
        profile:profiles!inner (
          username, full_name, avatar_url,
          group_members!fk_user_id!inner (group_id)
        )
      `,
      )
      .eq("profile.group_members.group_id", groupId)
      .order("points", { ascending: false })
      .order("achieved_at", { ascending: true });

    if (error) {
      throw new DatabaseError(`Failed to fetch game leaderboard: ${error.message}`);
    }

    const boards: Record<GameBoard, GameLeaderboardEntry[]> = {
      schicht: [],
      endlos: [],
      woche: [],
    };
    for (const row of data as NeverNull<(typeof data)[number]>[]) {
      const entries = boards[row.board as GameBoard];
      entries.push({
        userId: row.user_id,
        username: row.profile.username,
        fullName: row.profile.full_name,
        avatarUrl: row.profile.avatar_url,
        garden: row.garden,
        points: row.points,
        position: entries.length + 1,
      });
    }
    return boards;
  }
}
