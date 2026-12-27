"use client";

import { GAME_URL } from "@prostcounter/shared/game";
import { useTranslation } from "@prostcounter/shared/i18n";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useRef } from "react";

import { useGameMessages } from "./useGameMessages";

interface GameOverlayProps {
  onClose: () => void;
}

/** The game over the whole window. Unmounting it stops the game and its sound. */
export function GameOverlay({ onClose }: GameOverlayProps) {
  const { t } = useTranslation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  useGameMessages(iframeRef);

  // The keyboard only reaches the game while the iframe has focus
  const focusGame = () => iframeRef.current?.focus();

  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Content
          // Above the install banner (z-200)
          className="fixed inset-x-0 top-0 z-201 h-dvh bg-black outline-hidden"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            focusGame();
          }}
          // Only the button closes it: a tap on a toast or a stray Esc must not end a run
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title className="sr-only">{t("game.title")}</Dialog.Title>
          <iframe
            ref={iframeRef}
            src={GAME_URL}
            title={t("game.frameTitle")}
            allow="autoplay; web-share"
            className="size-full border-0"
            onLoad={focusGame}
          />
          {/* Middle of the left edge: the one spot the game keeps free of its own HUD */}
          <Dialog.Close
            aria-label={t("game.close")}
            className="absolute top-1/2 left-2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
          >
            <X className="size-5" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
