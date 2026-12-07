import { isValidElement } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import type { InsetEdgeProps } from "../../types";
export function InsetEdge({
  edge,
  inset,
  slot: Slot,
  onHeight,
  keyboardSpace = false,
  bottomGap = 0,
}: InsetEdgeProps) {
  const keyboard = useReanimatedKeyboardAnimation();
  const keyboardStyle = useAnimatedStyle(() => ({
    height: keyboardSpace
      ? Math.max(0, Math.abs(keyboard.height.value) - bottomGap)
      : 0,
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
  return (
    <>
      {edge === "bottom" && keyboardSpace && (
        <Animated.View
          pointerEvents="none"
          testID="widgeton-keyboard-space"
          style={keyboardStyle}
        />
      )}
      {measured}
    </>
  );
}
