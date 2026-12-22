import { WRAPPED_STORY_THEME } from "@prostcounter/shared/wrapped";
import { useState } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

/** Cream paper with the faint blue-white rhombus pattern. */
export function PaperBackground() {
  // With percentages the pattern keeps covering only the first size it was drawn at,
  // which is wrong in a modal on the iPhone Duo and after folding it
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  return (
    <View className="absolute inset-0 bg-wrapped-paper" pointerEvents="none" onLayout={onLayout}>
      <Svg width={size.width} height={size.height}>
        <Defs>
          <Pattern id="wrapped-rhombus" width={28} height={28} patternUnits="userSpaceOnUse">
            <Path
              d="M14 0 L28 14 L14 28 L0 14 Z"
              fill={WRAPPED_STORY_THEME.patternBlue}
              fillOpacity={WRAPPED_STORY_THEME.patternOpacity}
            />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width={size.width} height={size.height} fill="url(#wrapped-rhombus)" />
      </Svg>
    </View>
  );
}
