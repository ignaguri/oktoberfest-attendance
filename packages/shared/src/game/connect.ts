import {
  type CreateGameConnectCodeInput,
  CreateGameConnectCodeSchema,
} from "../schemas/game.schema";
import { GAME_ORIGIN } from "./messages";

/** The game's own page: opens its app, or shows the code to type there. */
export function gameReturnUrl(code: string): string {
  return `${GAME_ORIGIN}/connected/${code}`;
}

/** What the game put into /connect-game?c=...&on=..., or null when it's broken. */
export function parseConnectParams(c: unknown, on: unknown): CreateGameConnectCodeInput | null {
  const result = CreateGameConnectCodeSchema.safeParse({ challenge: c, device: on });
  return result.success ? result.data : null;
}

/** The page to come back to after signing in. */
export function connectGamePath({ challenge, device }: CreateGameConnectCodeInput): string {
  return `/connect-game?c=${challenge}&on=${device}`;
}
