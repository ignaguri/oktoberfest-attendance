import type { Database } from "@prostcounter/db";
import type {
  CreateGameConnectCodeInput,
  GameConnection,
  GameDevice,
} from "@prostcounter/shared";
import type { SupabaseClient } from "@supabase/supabase-js";

import { DatabaseError } from "../../middleware/error";
import type { IGameConnectionRepository } from "../interfaces";

export class SupabaseGameConnectionRepository implements IGameConnectionRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async createCode({ challenge, device }: CreateGameConnectCodeInput): Promise<string | null> {
    const { data, error } = await this.supabase.rpc("create_game_connect_code", {
      p_challenge: challenge,
      p_device: device,
    });
    if (error) {
      throw new DatabaseError(`Failed to create game connect code: ${error.message}`);
    }
    return data;
  }

  async list(): Promise<GameConnection[]> {
    const { data, error } = await this.supabase
      .from("game_connections")
      .select("id, device, created_at, last_used_at")
      .order("last_used_at", { ascending: false });
    if (error) {
      throw new DatabaseError(`Failed to fetch game connections: ${error.message}`);
    }
    return data.map((row) => ({
      id: row.id,
      device: row.device as GameDevice,
      createdAt: row.created_at,
      lastUsedAt: row.last_used_at,
    }));
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from("game_connections").delete().eq("id", id);
    if (error) {
      throw new DatabaseError(`Failed to remove game connection: ${error.message}`);
    }
  }
}
