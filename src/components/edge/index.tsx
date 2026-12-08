import { isValidElement } from "react";
import { View } from "react-native";
import type { InsetEdgeProps } from "../../types";
/** Renders a list header or footer in normal flow with its live safe-area spacer and optional height measurement. */
export function InsetEdge({
  edge,
  inset,
  slot: Slot,
  onHeight,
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
    <View onLayout={(event) => onHeight(event.nativeEvent.layout.height)}>
      {children}
    </View>
  ) : (
    children
  );
}
