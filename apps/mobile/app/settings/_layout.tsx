import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

import { screenContentLayout } from "@/components/navigation/screen-content";
import { defaultScreenOptions } from "@/lib/navigation/header-config";

export default function SettingsLayout() {
  const { t } = useTranslation();

  return (
    <Stack screenOptions={defaultScreenOptions} screenLayout={screenContentLayout}>
      <Stack.Screen
        name="notifications"
        options={{
          title: t("profile.notifications.title"),
        }}
      />
      <Stack.Screen
        name="photo-privacy"
        options={{
          title: t("profile.photoPrivacy.title"),
        }}
      />
      <Stack.Screen
        name="change-password"
        options={{
          title: t("profile.changePassword.title"),
        }}
      />
      <Stack.Screen
        name="whats-new"
        options={{
          title: t("whatsNew.title"),
        }}
      />
    </Stack>
  );
}
