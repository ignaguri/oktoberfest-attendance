import { formatGamePoints, highestScore } from "@prostcounter/shared/game";
import { Trans, useTranslation } from "@prostcounter/shared/i18n";
import { useRouter } from "expo-router";
import { Image } from "react-native";

import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { GAME_STORE_URL, openGameStorePage } from "@/lib/game/store";

import { useMyGameBests } from "./use-my-game-bests";

const LINK_HIT_SLOP = 12;

/** Something to do between festivals. */
export function GameHomeCard() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const bests = useMyGameBests();
  const best = bests && highestScore(bests);

  return (
    <Card variant="outline" size="md" className="bg-white p-2.5">
      <HStack space="md" className="items-center">
        <Image
          source={require("@/assets/images/biergarten-rush.png")}
          className="size-16 rounded-md"
          accessible={false}
        />
        <VStack className="flex-1">
          <Text className="text-base font-bold text-typography-900">{t("game.title")}</Text>
          {bests && (
            <Text className="text-sm text-typography-600">
              {best ? (
                <Trans
                  t={t}
                  i18nKey="game.yourBest"
                  values={{ score: formatGamePoints(best, i18n.language) }}
                  components={{ score: <Text className="text-sm font-bold text-typography-900" /> }}
                />
              ) : (
                t("game.tagline")
              )}
            </Text>
          )}
          {GAME_STORE_URL && (
            <Pressable
              onPress={openGameStorePage}
              hitSlop={LINK_HIT_SLOP}
              className="mt-1 self-start"
              accessibilityRole="link"
              accessibilityLabel={t("game.getApp")}
              accessibilityHint={t("game.getAppHint")}
            >
              <Text className="text-sm font-medium text-primary-700 underline">
                {t("game.getApp")}
              </Text>
            </Pressable>
          )}
        </VStack>
        <Button
          onPress={() => router.push("/play")}
          accessibilityLabel={t("game.play")}
          accessibilityHint={t("game.playHint")}
        >
          <ButtonText>{t("game.play")}</ButtonText>
        </Button>
      </HStack>
    </Card>
  );
}
