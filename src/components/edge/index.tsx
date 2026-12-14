import { isValidElement } from "react";
import { View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import type { InsetEdgeProps } from "../../types";
/**
 * Combines an internal safe-area spacer with optional footer content.
 *
 * @param props - Edge, inset height, footer slot, measurement callback, and animation.
 * @returns Normal-flow content with optional native layout animation.
 * @remarks A zero inset still participates in measurement without reserving space.
 * @internal
 */
export function InsetEdge({
  edge,
  inset,
  slot: Slot,
  onHeight,
  animate = false,
}: InsetEdgeProps) {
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
  return onHeight ? (
    <Animated.View
      layout={animate ? transition : undefined}
      onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
    >
      {children}
    </Animated.View>
  ) : (
    children
  );
}
/** Runs footer position changes on the UI thread without changing its natural height measurement. */
const transition = LinearTransition.duration(180);
