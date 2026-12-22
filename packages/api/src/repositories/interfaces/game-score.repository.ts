import type {
  GameBests,
  GameBoard,
  GameLeaderboardEntry,
  SubmitGameScoreInput,
} from "@prostcounter/shared";

export interface IGameScoreRepository {
  /** The player's best per board; boards they never played are missing. */
  getBests(userId: string): Promise<GameBests>;

  /** Saves the caller's score if it beats their best on that board. */
  submit(score: SubmitGameScoreInput): Promise<void>;

  /** Members who have played, best first. Equal scores: the earlier one leads. */
  getForGroup(groupId: string): Promise<Record<GameBoard, GameLeaderboardEntry[]>>;
}
