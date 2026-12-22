/**
 * Dev Screens Layout
 *
 * Layout for developer-only screens.
 * Only accessible in development mode.
 */

import { Stack } from "expo-router";

import { screenContentLayout } from "@/components/navigation/screen-content";
import { defaultScreenOptions } from "@/lib/navigation/header-config";

export default function DevLayout() {
  // Only show in development
  if (!__DEV__) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        ...defaultScreenOptions,
        headerShown: true,
      }}
      screenLayout={screenContentLayout}
    >
      <Stack.Screen
        name="database-debug"
        options={{
          title: "Database Debug",
        }}
      />
      <Stack.Screen
        name="components"
        options={{
          title: "Components",
        }}
      />
    </Stack>
  );
}
