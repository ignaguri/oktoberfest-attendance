import { useTranslation } from "@prostcounter/shared/i18n";
import { Stack } from "expo-router";

import { screenContentLayout } from "@/components/navigation/screen-content";
import { defaultScreenOptions } from "@/lib/navigation/header-config";

export default function FriendsLayout() {
  const { t } = useTranslation();

  return (
    <Stack screenOptions={defaultScreenOptions} screenLayout={screenContentLayout}>
      <Stack.Screen
        name="index"
        options={{
          title: t("friends.title"),
        }}
      />
      <Stack.Screen
        name="search"
        options={{
          title: t("friends.search.title"),
        }}
      />
    </Stack>
  );
}
