import { GAME_ORIGIN, GAME_URL } from "@prostcounter/shared/game";
import { useTranslation } from "@prostcounter/shared/i18n";
import { useIsFocused, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { X } from "lucide-react-native";
import { useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { type GameWebView, useGameMessages } from "@/components/game/use-game-messages";
import { useIgnoreBackButton } from "@/components/game/use-ignore-back-button";
import { useSidewaysScreen } from "@/components/game/use-sideways-screen";
import { ErrorState } from "@/components/ui/error-state";
import { Pressable } from "@/components/ui/pressable";
import { View } from "@/components/ui/view";
import { IconColors } from "@/lib/constants/colors";

/** Beer-Garden Rush over the whole screen. Leaving stops the game and its sound. */
export default function PlayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const webViewRef = useRef<GameWebView>(null);
  const handleMessage = useGameMessages(webViewRef);
  const [attempt, setAttempt] = useState(0);
  // Another screen can open on top, from a notification for example
  const isFocused = useIsFocused();
  useSidewaysScreen();
  useIgnoreBackButton();

  const restart = () => setAttempt((previous) => previous + 1);

  return (
    <SafeAreaView className="flex-1 bg-black">
      {isFocused && <StatusBar hidden />}
      <View className="flex-1">
        {isFocused && (
          <WebView<object>
            key={attempt}
            ref={webViewRef}
            source={{ uri: GAME_URL }}
            // Only the game may load here, so every message comes from it
            originWhitelist={[GAME_ORIGIN]}
            onMessage={handleMessage}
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
            onPress={() => router.back()}
            className="size-11 items-center justify-center rounded-full bg-black/50"
            accessibilityRole="button"
            accessibilityLabel={t("game.close")}
          >
            <X size={20} color={IconColors.white} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
