import { ErrorCodes } from "@prostcounter/shared/errors";
import { parseConnectParams } from "@prostcounter/shared/game";
import { useCreateGameConnectCode, useCurrentProfile } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import type {
  CreateGameConnectCodeInput,
  CreateGameConnectCodeResponse,
} from "@prostcounter/shared/schemas";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Gamepad2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { AppState, Linking, ScrollView } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ScreenContent } from "@/components/navigation/screen-content";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useAuth } from "@/lib/auth/AuthContext";
import { Colors, IconColors } from "@/lib/constants/colors";
import { logger } from "@/lib/logger";

/** Must match create_game_connect_code */
const CODE_LIFETIME_MS = 10 * 60 * 1000;

async function openGame(returnUrl: string) {
  try {
    await Linking.openURL(returnUrl);
  } catch {
    // The code on the screen still gets them there. Not logging the error: the code is in it
    logger.warn("Failed to go back to the game");
  }
}

/** Biergarten Rush's apps open this: /connect-game?c=...&on=..., see parseConnectParams. */
function ConnectGameContent({ request }: { request: CreateGameConnectCodeInput | null }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile } = useCurrentProfile();
  const createCode = useCreateGameConnectCode();
  const [connected, setConnected] = useState<CreateGameConnectCodeResponse | null>(null);
  const [failure, setFailure] = useState<"broken" | "failed" | null>(null);

  // Back after the code ran out: offer Connect again instead of a dead code
  useEffect(() => {
    if (!connected) {
      return;
    }
    const expiresAt = Date.now() + CODE_LIFETIME_MS;
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active" && Date.now() > expiresAt) {
        setConnected(null);
      }
    });
    return () => subscription.remove();
  }, [connected]);

  // dismissTo and not replace, see navigateToNotificationRoute
  const goHome = () => {
    router.dismissTo("/(tabs)/home");
  };

  if (connected) {
    return (
      <>
        <Heading size="xl" className="text-center text-typography-900">
          {t("game.connect.done")}
        </Heading>
        <Text className="text-center text-typography-500">{t("game.connect.doneBody")}</Text>
        <Text selectable className="text-center text-4xl font-bold tracking-widest">
          {connected.code}
        </Text>
        <VStack space="md" className="w-full">
          <Button size="lg" className="w-full" onPress={() => openGame(connected.returnUrl)}>
            <ButtonText>{t("game.connect.openGame")}</ButtonText>
          </Button>
          <Button
            variant="outline"
            action="secondary"
            size="lg"
            className="w-full"
            onPress={goHome}
          >
            <ButtonText>{t("common.buttons.close")}</ButtonText>
          </Button>
        </VStack>
      </>
    );
  }

  if (!request || failure === "broken") {
    return (
      <>
        <Heading size="xl" className="text-center text-typography-900">
          {t("game.connect.title")}
        </Heading>
        <Text className="text-center text-typography-500">{t("game.connect.broken")}</Text>
        <Button size="lg" className="w-full" onPress={goHome}>
          <ButtonText>{t("common.buttons.close")}</ButtonText>
        </Button>
      </>
    );
  }

  const handleConnect = async () => {
    setFailure(null);
    try {
      const response = await createCode.mutateAsync(request);
      setConnected(response);
      await openGame(response.returnUrl);
    } catch (error) {
      const isTaken = (error as { code?: string }).code === ErrorCodes.CONFLICT;
      setFailure(isTaken ? "broken" : "failed");
    }
  };

  return (
    <>
      <Heading size="xl" className="text-center text-typography-900">
        {t("game.connect.title")}
      </Heading>
      <Text className="text-center text-typography-500">{t("game.connect.body")}</Text>
      <Text size="sm" className="text-center text-typography-500">
        {t("game.connect.signedInAs", { name: profile?.username || user?.email })}
      </Text>
      {failure === "failed" && (
        <Text accessibilityRole="alert" className="text-center text-error-600">
          {t("game.connect.failed")}
        </Text>
      )}
      <VStack space="md" className="w-full">
        <Button
          size="lg"
          className="w-full"
          onPress={handleConnect}
          isDisabled={createCode.loading}
        >
          {createCode.loading && <ButtonSpinner color={Colors.white} />}
          <ButtonText>{t("game.connect.connect")}</ButtonText>
        </Button>
        <Button variant="outline" action="secondary" size="lg" className="w-full" onPress={goHome}>
          <ButtonText>{t("game.connect.notNow")}</ButtonText>
        </Button>
      </VStack>
    </>
  );
}

export default function ConnectGameScreen() {
  const { c, on } = useLocalSearchParams<{ c?: string; on?: string }>();
  const request = parseConnectParams(c, on);

  return (
    // The root provider stops updating behind a full-screen modal, so folding would leave stale insets
    <SafeAreaProvider>
      <ScreenContent>
        <ScrollView
          className="flex-1 bg-background-50"
          contentContainerClassName="grow items-center justify-center p-6"
        >
          <VStack space="xl" className="w-full items-center">
            <Gamepad2 size={64} color={IconColors.primary} />
            {/* The key: a second link opens in this same screen and must start over */}
            <ConnectGameContent key={request?.challenge} request={request} />
          </VStack>
        </ScrollView>
      </ScreenContent>
    </SafeAreaProvider>
  );
}
