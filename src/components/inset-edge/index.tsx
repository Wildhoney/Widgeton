import { isValidElement } from "react";
import { View } from "react-native";
import type { InsetEdgeProps } from "../../types";
export function InsetEdge({ edge, inset, slot: Slot }: InsetEdgeProps) {
  const content = isValidElement(Slot) ? Slot : Slot ? <Slot /> : null;
  const spacer = (
    <View
      testID={`widgeton-safe-${edge}`}
      pointerEvents="none"
      style={{ height: inset }}
    />
  );
  return edge === "top" ? (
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
}
