import { QueryKeys, useApiClient, useSetQueryData } from "@prostcounter/shared/data";
import {
  buildContextMessage,
  GAME_ORIGIN,
  type GameSource,
  parseGameMessage,
} from "@prostcounter/shared/game";
import { useSubmitGameScore } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import type { GameContextResponse, SubmitGameScoreInput } from "@prostcounter/shared/schemas";
import { type RefObject, useEffect, useRef } from "react";
import { toast } from "sonner";

import { logger } from "@/lib/logger";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

const SAVE_FAILED_TOAST_ID = "game-save-failed";

async function getLoggedInUserId(): Promise<string | undefined> {
  const { data } = await createSupabaseBrowserClient().auth.getSession();
  return data.session?.user.id;
}

/** Answers the game in the iframe and saves the scores it sends. */
export function useGameMessages(iframeRef: RefObject<HTMLIFrameElement | null>) {
  const { t } = useTranslation();
  const apiClient = useApiClient();
  const setQueryData = useSetQueryData();
  const { mutateAsync: submitScore } = useSubmitGameScore();
  const playerIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Without an answer the game plays on alone and keeps its runs for next time.
    async function answerReady(source: GameSource) {
      try {
        const context: GameContextResponse = await apiClient.game.context();
        // The service worker can hand back another account's cached answer
        if (context.playerId !== (await getLoggedInUserId())) {
          return;
        }
        playerIdRef.current = context.playerId;
        setQueryData(QueryKeys.gameContext(), context);
        iframeRef.current?.contentWindow?.postMessage(
          buildContextMessage(source, context.playerId, context.bests),
          GAME_ORIGIN,
        );
      } catch (error) {
        logger.warn("Failed to load the game context", { error: String(error) });
      }
    }

    async function saveScore(score: SubmitGameScoreInput) {
      // Another tab may have switched accounts since the game was told who plays
      if (!playerIdRef.current || playerIdRef.current !== (await getLoggedInUserId())) {
        return;
      }
      try {
        await submitScore(score);
      } catch {
        toast.error(t("game.saveFailed"), { id: SAVE_FAILED_TOAST_ID });
      }
    }

    function handleMessage(event: MessageEvent) {
      if (event.origin !== GAME_ORIGIN || event.source !== iframeRef.current?.contentWindow) {
        return;
      }
      const message = parseGameMessage(event.data);
      if (message?.type === "ready") {
        void answerReady(message.source);
      } else if (message?.type === "score") {
        const { board, garden, points } = message;
        void saveScore({ board, garden, points });
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [apiClient, iframeRef, setQueryData, submitScore, t]);
}
