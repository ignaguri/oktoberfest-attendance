import type { SubmitGameScoreInput } from "@prostcounter/shared";

export interface GamePlayer {
  id: string;
  username: string | null;
}

export interface GameAccount {
  player: GamePlayer;
  /** One per board and garden */
  scores: SubmitGameScoreInput[];
}

export type ConnectGameResult =
  | ({ status: "ok"; key: string } & GameAccount)
  | { status: "wrong" | "gone" };

/** For the game, which has no session: its secret or key is the proof. */
export interface IGameAppRepository {
  connect(secret: string, code: string): Promise<ConnectGameResult>;
  /** Null for an unknown key. */
  getAccount(key: string): Promise<GameAccount | null>;
  /** False for an unknown key. */
  submit(key: string, score: SubmitGameScoreInput): Promise<boolean>;
  disconnect(key: string): Promise<void>;
}
