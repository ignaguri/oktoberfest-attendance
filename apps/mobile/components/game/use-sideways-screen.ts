import { useFocusEffect } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { useCallback } from "react";

import { logger } from "@/lib/logger";

const { LANDSCAPE, PORTRAIT_UP } = ScreenOrientation.OrientationLock;

function lockTo(orientation: ScreenOrientation.OrientationLock) {
  ScreenOrientation.lockAsync(orientation).catch((error: unknown) => {
    logger.warn("Failed to change the screen orientation", { error: String(error) });
  });
}

/** Keeps the screen sideways while it's the open one, even with the phone's rotation lock on. */
export function useSidewaysScreen() {
  useFocusEffect(
    useCallback(() => {
      lockTo(LANDSCAPE);
      return () => lockTo(PORTRAIT_UP);
    }, []),
  );
}
