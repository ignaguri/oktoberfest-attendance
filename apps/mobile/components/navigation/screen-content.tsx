import type { ReactElement, ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Keeps a screen clear of side insets (the iPhone Duo has its status area and
 * tab bar on the right) and centers it in wide windows. Headers are native, so
 * they stay full width.
 */
export function ScreenContent({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-background-50"
      style={{ paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <View className="w-full max-w-content flex-1 self-center">{children}</View>
    </View>
  );
}

/** For `screenLayout`, which is called as a plain function, so hooks have to stay in `ScreenContent`. */
export function screenContentLayout({ children }: { children: ReactNode }): ReactElement {
  return <ScreenContent>{children}</ScreenContent>;
}
