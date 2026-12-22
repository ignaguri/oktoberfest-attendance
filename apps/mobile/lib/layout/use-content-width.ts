import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { contentColumn, contentWidth } from "./content-width";

/** Window width without the side insets. Follows folds and rotations. */
export function useSafeWidth(): number {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return width - insets.left - insets.right;
}

/** Width available inside `ScreenContent`. Follows folds and rotations. */
export function useContentWidth(): number {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return contentWidth({ windowWidth, insetLeft: insets.left, insetRight: insets.right });
}

/** Lines up an overlay, such as a sheet, with the content column of the screen below it. */
export function useContentColumnStyle(): { width: number; marginLeft: number } {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return contentColumn({ windowWidth, insetLeft: insets.left, insetRight: insets.right });
}
