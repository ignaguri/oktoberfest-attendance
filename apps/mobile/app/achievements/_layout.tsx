import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

import { screenContentLayout } from "@/components/navigation/screen-content";
import { defaultScreenOptions } from "@/lib/navigation/header-config";

export default function AchievementsLayout() {
  const { t } = useTranslation();

  return (
    <Stack screenOptions={defaultScreenOptions} screenLayout={screenContentLayout}>
      <Stack.Screen
        name="index"
        options={{
          title: t("achievements.pageTitle"),
        }}
      />
    </Stack>
  );
}
