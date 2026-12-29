import type { Database } from "@prostcounter/db";
import type { SubmitGameScoreInput } from "@prostcounter/shared";
import type { SupabaseClient } from "@supabase/supabase-js";

import { DatabaseError } from "../../middleware/error";
import type { ConnectGameResult, GameAccount, IGameAppRepository } from "../interfaces";

/** Runs as anon: the database functions check the secret or the key themselves. */
export class SupabaseGameAppRepository implements IGameAppRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async connect(secret: string, code: string): Promise<ConnectGameResult> {
    const { data, error } = await this.supabase.rpc("connect_game", {
      p_secret: secret,
      p_code: code,
    });
    if (error) {
      throw new DatabaseError(`Failed to connect game: ${error.message}`);
    }
    const row = data[0];
    if (row?.status === "ok") {
      return {
        status: "ok",
        key: row.game_key,
        player: { id: row.user_id, username: row.username },
        scores: row.scores as SubmitGameScoreInput[],
      };
    }
    return { status: row?.status === "wrong" ? "wrong" : "gone" };
  }

  async getAccount(key: string): Promise<GameAccount | null> {
    const { data, error } = await this.supabase.rpc("get_game_scores_by_key", { p_key: key });
    if (error) {
      throw new DatabaseError(`Failed to fetch game scores by key: ${error.message}`);
    }
    const row = data[0];
    if (!row) {
      return null;
    }
    return {
      player: { id: row.user_id, username: row.username },
      scores: row.scores as SubmitGameScoreInput[],
    };
  }

  async submit(key: string, score: SubmitGameScoreInput): Promise<boolean> {
    const { data, error } = await this.supabase.rpc("submit_game_score_by_key", {
      p_key: key,
      p_board: score.board,
      p_garden: score.garden,
      p_points: score.points,
    });
    if (error) {
      throw new DatabaseError(`Failed to save game score by key: ${error.message}`);
    }
    return data;
  }

  async disconnect(key: string): Promise<void> {
    const { error } = await this.supabase.rpc("disconnect_game", { p_key: key });
    if (error) {
      throw new DatabaseError(`Failed to disconnect game: ${error.message}`);
    }
  }
}
