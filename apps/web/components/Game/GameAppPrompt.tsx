"use client";

import { useTranslation } from "@prostcounter/shared/i18n";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface GameAppPromptProps {
  storeUrl: string;
  /** Either answer: it isn't shown again */
  onAnswer: (answer: "accepted" | "dismissed") => void;
}

/** Tells someone who just played that the game has its own app. */
export function GameAppPrompt({ storeUrl, onAnswer }: GameAppPromptProps) {
  const { t } = useTranslation();
  const dismiss = () => onAnswer("dismissed");

  return (
    <Dialog open onOpenChange={dismiss}>
      {/* Above the install banner (z-200) */}
      <DialogContent showCloseButton={false} className="z-201 max-w-xs sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("game.appPrompt.title")}</DialogTitle>
          <DialogDescription>{t("game.appPrompt.body")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={dismiss}>
            {t("game.appPrompt.dismiss")}
          </Button>
          <Button asChild variant="yellow">
            <a
              href={storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onAnswer("accepted")}
            >
              {t("game.getApp")}
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
