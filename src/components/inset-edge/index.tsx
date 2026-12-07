import { isValidElement } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import type { InsetEdgeProps } from "../../types";
export function InsetEdge({
  edge,
  inset,
  slot: Slot,
  onHeight,
  footerShift,
}: InsetEdgeProps) {
  const keyboardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: footerShift?.value ?? 0 }],
  }));
  const content = isValidElement(Slot) ? Slot : Slot ? <Slot /> : null;
  const spacer = (
    <View
      testID={`widgeton-safe-${edge}`}
      pointerEvents="none"
      style={{ height: inset }}
    />
  );
  const children =
    edge === "top" ? (
      <>
        {spacer}
        {content}
      </>
    ) : (
      <>
        {content}
        {spacer}
      </>
    );
  const measured = onHeight ? (
    <View onLayout={(event) => onHeight(event.nativeEvent.layout.height)}>
      {children}
    </View>
  ) : (
    children
  );
  return edge === "bottom" && footerShift ? (
    <Animated.View testID="widgeton-keyboard-footer" style={keyboardStyle}>
      {measured}
    </Animated.View>
  ) : (
    measured
  );
}
