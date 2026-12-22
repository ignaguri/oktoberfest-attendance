import { formatGamePoints, GAME_BOARD_NAMES, gardenName } from "@prostcounter/shared/game";
import { useTranslation } from "@prostcounter/shared/i18n";
import { GAME_BOARDS, type GameBests } from "@prostcounter/shared/schemas";

import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";

const NO_BEST = "–";

/** One column per board with the best score and where it was played. */
export function GameBestsRow({ bests }: { bests: GameBests }) {
  const { i18n } = useTranslation();

  return (
    <HStack space="sm">
      {GAME_BOARDS.map((board) => {
        const best = bests[board];
        const garden = best && gardenName(board, best.garden);
        return (
          <VStack key={board} className="flex-1 items-center" accessible>
            <Text className="text-center text-xs text-typography-500">
              {GAME_BOARD_NAMES[board]}
            </Text>
            <Text className="text-center text-lg font-bold text-typography-900">
              {best ? formatGamePoints(best.points, i18n.language) : NO_BEST}
            </Text>
            {garden && <Text className="text-center text-xs text-typography-500">{garden}</Text>}
          </VStack>
        );
      })}
    </HStack>
  );
}
