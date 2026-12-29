"use client";

import { formatGamePoints, highestScore } from "@prostcounter/shared/game";
import { Trans, useTranslation } from "@prostcounter/shared/i18n";
import Image from "next/image";
import { Link } from "next-view-transitions";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import GameImage from "@/public/images/biergarten-rush.png";

import { useGameStoreUrl } from "./useGameStoreUrl";
import { useMyGameBests } from "./useMyGameBests";

/** Something to do between festivals. */
export function GameHomeCard() {
  const { t, i18n } = useTranslation();
  const bests = useMyGameBests();
  const storeUrl = useGameStoreUrl();
  const best = bests && highestScore(bests);

  return (
    <Card className="flex w-full flex-row items-center gap-3 p-2.5">
      <Image src={GameImage} alt="" className="size-16 shrink-0 rounded-md" />
      <div className="min-w-0 flex-1 text-left">
        <p className="font-semibold" translate="no">
          {t("game.title")}
        </p>
        {bests && (
          <p className="text-sm text-gray-600">
            {best ? (
              <Trans
                t={t}
                i18nKey="game.yourBest"
                values={{ score: formatGamePoints(best, i18n.language) }}
                components={{
                  score: <span className="font-semibold text-gray-900 tabular-nums" />,
                }}
              />
            ) : (
              t("game.tagline")
            )}
          </p>
        )}
        {storeUrl && (
          <a
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-1 text-sm font-medium text-yellow-700 underline underline-offset-4 hover:no-underline"
          >
            {t("game.getApp")}
          </a>
        )}
      </div>
      <Button asChild variant="yellow">
        <Link href="/play">{t("game.play")}</Link>
      </Button>
    </Card>
  );
}
