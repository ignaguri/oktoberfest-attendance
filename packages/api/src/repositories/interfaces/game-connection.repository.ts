import type { CreateGameConnectCodeInput, GameConnection } from "@prostcounter/shared";

/** For the player, with their session. */
export interface IGameConnectionRepository {
  /** Null when the challenge is used up: someone else's, or too many wrong codes. */
  createCode(input: CreateGameConnectCodeInput): Promise<string | null>;
  list(): Promise<GameConnection[]>;
  remove(id: string): Promise<void>;
}
