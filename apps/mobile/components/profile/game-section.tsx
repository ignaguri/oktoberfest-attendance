import { useTranslation } from "@prostcounter/shared/i18n";
import { useRouter } from "expo-router";
import { ChevronRight, Gamepad2 } from "lucide-react-native";

import { Card } from "@/components/ui/card";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { IconColors } from "@/lib/constants/colors";

/** The way into the game during a festival, when Home doesn't show it. */
export function GameSection() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Card size="md" variant="elevated">
      <Pressable
        className="flex-row items-center justify-between"
        onPress={() => router.push("/play")}
        accessibilityRole="button"
        accessibilityLabel={t("game.title")}
        accessibilityHint={t("game.playHint")}
      >
        <View className="flex-row items-center gap-3">
          <Gamepad2 size={20} color={IconColors.default} />
          <Text className="font-semibold text-typography-900">{t("game.title")}</Text>
        </View>
        <ChevronRight size={20} color={IconColors.muted} />
      </Pressable>
    </Card>
  );
}
