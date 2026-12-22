"use client";

import { useTranslation } from "@prostcounter/shared/i18n";
import { useEffect, useState } from "react";

import { enterGameFullscreen, leaveGameFullscreen } from "@/components/Game/fullscreen";
import { GameBestsRow } from "@/components/Game/GameBestsRow";
import { GameOverlay } from "@/components/Game/GameOverlay";
import { useMyGameBests } from "@/components/Game/useMyGameBests";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PlayPage() {
  const { t } = useTranslation();
  const bests = useMyGameBests();
  const [isPlaying, setIsPlaying] = useState(false);

  // Also covers leaving the page with the back button
  useEffect(() => leaveGameFullscreen, []);

  const play = () => {
    setIsPlaying(true);
    void enterGameFullscreen();
  };

  const close = () => {
    setIsPlaying(false);
    leaveGameFullscreen();
  };

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold" translate="no">
          {t("game.title")}
        </h1>
        <p className="text-balance text-gray-600">{t("game.description")}</p>
      </div>
      <Button variant="yellow" size="lg" className="w-full max-w-xs" onClick={play}>
        {t("game.play")}
      </Button>
      {bests && (
        <Card className="w-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">{t("game.yourBests")}</CardTitle>
          </CardHeader>
          <CardContent>
            <GameBestsRow bests={bests} />
          </CardContent>
        </Card>
      )}
      {isPlaying && <GameOverlay onClose={close} />}
    </div>
  );
}
