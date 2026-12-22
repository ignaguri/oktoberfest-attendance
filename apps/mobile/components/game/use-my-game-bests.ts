import { useGameContext } from "@prostcounter/shared/hooks";
import type { GameBests } from "@prostcounter/shared/schemas";

import { useAuth } from "@/lib/auth/AuthContext";

/** The logged-in player's bests; null until loaded, or if the answer is another account's. */
export function useMyGameBests(): GameBests | null {
  const { data: context } = useGameContext();
  const { user } = useAuth();

  return context && context.playerId === user?.id ? context.bests : null;
}
