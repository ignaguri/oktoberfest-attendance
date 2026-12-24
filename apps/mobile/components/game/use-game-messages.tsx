import { QueryKeys, useApiClient, useSetQueryData } from "@prostcounter/shared/data";
import { buildContextMessage, type GameSource, parseGameMessage } from "@prostcounter/shared/game";
import { useSubmitGameScore } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import type { GameContextResponse, SubmitGameScoreInput } from "@prostcounter/shared/schemas";
import { type RefObject, useCallback } from "react";
import type { WebView, WebViewMessageEvent } from "react-native-webview";

import { Toast, ToastTitle, useToast } from "@/components/ui/toast";
import { useAuth } from "@/lib/auth/AuthContext";
import { logger } from "@/lib/logger";

const SAVE_FAILED_TOAST_ID = "game-save-failed";

// The package's own default type parameter rejects every prop
export type GameWebView = WebView<object>;

/** The game reads only messages posted from inside its own page. */
function postToGame(webView: GameWebView | null, message: string) {
  webView?.injectJavaScript(
    `window.postMessage(${JSON.stringify(message)}, window.location.origin); true;`,
  );
}

/** Answers the game in the WebView and saves the scores it sends. */
export function useGameMessages(webViewRef: RefObject<GameWebView | null>) {
  const { t } = useTranslation();
  const toast = useToast();
  const { user } = useAuth();
  const userId = user?.id;
  const apiClient = useApiClient();
  const setQueryData = useSetQueryData();
  const { mutateAsync: submitScore } = useSubmitGameScore();

  return useCallback(
    (event: WebViewMessageEvent) => {
      // Without an answer the game plays on alone and keeps its runs for next time.
      async function answerReady(source: GameSource) {
        try {
          const context: GameContextResponse = await apiClient.game.context();
          if (context.playerId !== userId) {
            return;
          }
          setQueryData(QueryKeys.gameContext(), context);
          postToGame(
            webViewRef.current,
            buildContextMessage(source, context.playerId, context.bests),
          );
        } catch (error) {
          logger.warn("Failed to load the game context", { error: String(error) });
        }
      }

      async function saveScore(score: SubmitGameScoreInput) {
        try {
          await submitScore(score);
        } catch {
          if (toast.isActive(SAVE_FAILED_TOAST_ID)) {
            return;
          }
          toast.show({
            id: SAVE_FAILED_TOAST_ID,
            placement: "top",
            render: ({ id }) => (
              <Toast nativeID={`toast-${id}`} action="error" variant="solid" className="mx-4">
                <ToastTitle>{t("game.saveFailed")}</ToastTitle>
              </Toast>
            ),
          });
        }
      }

      const message = parseGameMessage(event.nativeEvent.data);
      if (message?.type === "ready") {
        void answerReady(message.source);
      } else if (message?.type === "score") {
        const { board, garden, points } = message;
        void saveScore({ board, garden, points });
      }
    },
    [apiClient, setQueryData, submitScore, t, toast, userId, webViewRef],
  );
}
