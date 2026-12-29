"use client";

import { useTrack } from "@prostcounter/shared/analytics/react";
import { useTranslation } from "@prostcounter/shared/i18n";
import { useEffect, useState } from "react";

import { enterGameFullscreen, leaveGameFullscreen } from "@/components/Game/fullscreen";
import { GameAppPrompt } from "@/components/Game/GameAppPrompt";
import { GameBestsRow } from "@/components/Game/GameBestsRow";
import { GameOverlay } from "@/components/Game/GameOverlay";
import { useGameStoreUrl } from "@/components/Game/useGameStoreUrl";
import { useMyGameBests } from "@/components/Game/useMyGameBests";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isGameAppPromptAnswered, saveGameAppPromptAnswered } from "@/lib/game-app-prompt";

export default function PlayPage() {
  const { t } = useTranslation();
  const track = useTrack();
  const bests = useMyGameBests();
  const [isPlaying, setIsPlaying] = useState(false);
  const storeUrl = useGameStoreUrl();
  const [isAppPromptOpen, setIsAppPromptOpen] = useState(false);

  // Also covers leaving the page with the back button
  useEffect(() => leaveGameFullscreen, []);

  const play = () => {
    setIsPlaying(true);
    void enterGameFullscreen();
  };

  const close = () => {
    setIsPlaying(false);
    leaveGameFullscreen();
    setIsAppPromptOpen(!isGameAppPromptAnswered());
  };

  const answerAppPrompt = (answer: "accepted" | "dismissed") => {
    track("prompt_answered", { prompt: "game_app", answer });
    saveGameAppPromptAnswered();
    setIsAppPromptOpen(false);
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
      {storeUrl && isAppPromptOpen && (
        <GameAppPrompt storeUrl={storeUrl} onAnswer={answerAppPrompt} />
      )}
    </div>
  );
}
