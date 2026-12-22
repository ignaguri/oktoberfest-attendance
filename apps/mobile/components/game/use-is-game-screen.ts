import { useSegments } from "expo-router";

/** For app-wide popups and pills, which must not cover a run. */
export function useIsGameScreen(): boolean {
  return useSegments()[0] === "play";
}
