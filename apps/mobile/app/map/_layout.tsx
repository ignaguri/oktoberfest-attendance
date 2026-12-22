import { useTranslation } from "@prostcounter/shared/i18n";
import { Stack } from "expo-router";

import { screenContentLayout } from "@/components/navigation/screen-content";
import { defaultScreenOptions } from "@/lib/navigation/header-config";
import { QuickAttendanceProvider } from "@/lib/quick-attendance";

export default function MapLayout() {
  const { t } = useTranslation();

  return (
    <QuickAttendanceProvider>
      <Stack screenOptions={defaultScreenOptions} screenLayout={screenContentLayout}>
        <Stack.Screen
          name="index"
          options={{
            title: t("location.map.title"),
          }}
        />
      </Stack>
    </QuickAttendanceProvider>
  );
}
