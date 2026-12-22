import { useGameContext } from "@prostcounter/shared/hooks";
import type { GameBests } from "@prostcounter/shared/schemas";

import { useCurrentUser } from "@/hooks/useProfile";

/** The logged-in player's bests; null until loaded, or if the answer is another account's. */
export function useMyGameBests(): GameBests | null {
  const { data: context } = useGameContext();
  const { data: user } = useCurrentUser();

  return context && context.playerId === user?.id ? context.bests : null;
}
