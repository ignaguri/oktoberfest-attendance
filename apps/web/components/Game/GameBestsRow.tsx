import { formatGamePoints, GAME_BOARD_NAMES, gardenName } from "@prostcounter/shared/game";
import { useTranslation } from "@prostcounter/shared/i18n";
import { GAME_BOARDS, type GameBests } from "@prostcounter/shared/schemas";

const NO_BEST = "–";

/** One column per board with the best score and where it was played. */
export function GameBestsRow({ bests }: { bests: GameBests }) {
  const { i18n } = useTranslation();

  return (
    <dl className="grid w-full grid-cols-3 gap-2 text-center">
      {GAME_BOARDS.map((board) => {
        const best = bests[board];
        return (
          <div key={board} className="flex flex-col gap-0.5">
            <dt className="text-xs text-gray-500" translate="no">
              {GAME_BOARD_NAMES[board]}
            </dt>
            <dd className="text-lg font-bold tabular-nums">
              {best ? formatGamePoints(best.points, i18n.language) : NO_BEST}
            </dd>
            {best && (
              <dd className="text-xs text-gray-500" translate="no">
                {gardenName(board, best.garden)}
              </dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}
