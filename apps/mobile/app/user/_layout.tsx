import { useTranslation } from "@prostcounter/shared/i18n";
import { Stack } from "expo-router";

import { screenContentLayout } from "@/components/navigation/screen-content";
import { defaultScreenOptions } from "@/lib/navigation/header-config";

export default function UserLayout() {
  const { t } = useTranslation();

  return (
    <Stack screenOptions={defaultScreenOptions} screenLayout={screenContentLayout}>
      <Stack.Screen
        name="[id]"
        options={{
          title: t("profile.page.title"),
        }}
      />
    </Stack>
  );
}
