import { useTranslation } from "@prostcounter/shared/i18n";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { defaultScreenOptions } from "@/lib/navigation/header-config";

export default function WrappedLayout() {
  const { t } = useTranslation();

  return (
    // The root provider stops updating behind a full-screen modal, so folding would leave stale insets
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen
          name="archive"
          options={{
            ...defaultScreenOptions,
            headerShown: true,
            title: t("profile.wrappedArchive.title"),
          }}
        />
        <Stack.Screen
          name="personas"
          options={{
            ...defaultScreenOptions,
            headerShown: true,
            title: t("wrapped.personas.title"),
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
