import { useTrack } from "@prostcounter/shared/analytics/react";
import { GAME_ORIGIN, GAME_URL } from "@prostcounter/shared/game";
import { useTranslation } from "@prostcounter/shared/i18n";
import { useIsFocused, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { GameAppPrompt } from "@/components/game/game-app-prompt";
import { type GameWebView, useGameMessages } from "@/components/game/use-game-messages";
import { useIgnoreBackButton } from "@/components/game/use-ignore-back-button";
import { useSidewaysScreen } from "@/components/game/use-sideways-screen";
import { ErrorState } from "@/components/ui/error-state";
import { Pressable } from "@/components/ui/pressable";
import { View } from "@/components/ui/view";
import { IconColors } from "@/lib/constants/colors";
import { isGameAppPromptAnswered, saveGameAppPromptAnswered } from "@/lib/game/app-prompt";
import { GAME_STORE_URL } from "@/lib/game/store";

/** Biergarten Rush over the whole screen. Leaving stops the game and its sound. */
export default function PlayScreen() {
  const { t } = useTranslation();
  const track = useTrack();
  const router = useRouter();
  const webViewRef = useRef<GameWebView>(null);
  const handleMessage = useGameMessages(webViewRef);
  const [attempt, setAttempt] = useState(0);
  // Another screen can open on top, from a notification for example
  const isFocused = useIsFocused();
  useSidewaysScreen();
  useIgnoreBackButton();

  // Only once the game has loaded: "Like it?" makes no sense after an error
  const hasLoadedRef = useRef(false);
  const [isAppPromptDue, setIsAppPromptDue] = useState(false);
  const [isAppPromptOpen, setIsAppPromptOpen] = useState(false);
  useEffect(() => {
    if (GAME_STORE_URL) {
      void isGameAppPromptAnswered().then((isAnswered) => setIsAppPromptDue(!isAnswered));
    }
  }, []);

  const close = () => {
    if (isAppPromptDue && hasLoadedRef.current) {
      setIsAppPromptOpen(true);
      return;
    }
    router.back();
  };

  const answerAppPrompt = (answer: "accepted" | "dismissed") => {
    track("prompt_answered", { prompt: "game_app", answer });
    void saveGameAppPromptAnswered();
    router.back();
  };

  const restart = () => setAttempt((previous) => previous + 1);

  return (
    <SafeAreaView className="flex-1 bg-black">
      {isFocused && <StatusBar hidden />}
      <View className="flex-1">
        {isFocused && !isAppPromptOpen && (
          <WebView<object>
            key={attempt}
            ref={webViewRef}
            source={{ uri: GAME_URL }}
            // Only the game may load here, so every message comes from it
            originWhitelist={[GAME_ORIGIN]}
            onMessage={handleMessage}
            onLoad={() => {
              hasLoadedRef.current = true;
            }}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            scrollEnabled={false}
            overScrollMode="never"
            startInLoadingState
            renderLoading={() => <View className="absolute inset-0 bg-black" />}
            renderError={() => (
              <View className="absolute inset-0 justify-center bg-background-50 px-12">
                <ErrorState message={t("game.loadFailed")} onRetry={restart} />
              </View>
            )}
            // The system can stop the page to free memory, which leaves it blank
            onContentProcessDidTerminate={restart}
            onRenderProcessGone={restart}
          />
        )}
        {/* Middle of the left edge: the one spot the game keeps free of its own HUD */}
        <View className="absolute inset-y-0 left-2 justify-center" pointerEvents="box-none">
          <Pressable
            onPress={close}
            className="size-11 items-center justify-center rounded-full bg-black/50"
            accessibilityRole="button"
            accessibilityLabel={t("game.close")}
          >
            <X size={20} color={IconColors.white} />
          </Pressable>
        </View>
      </View>
      <GameAppPrompt isOpen={isFocused && isAppPromptOpen} onAnswer={answerAppPrompt} />
    </SafeAreaView>
  );
}
