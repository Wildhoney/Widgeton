import { scheduleOnRN } from "react-native-worklets";
import { useState } from "react";
import { Platform } from "react-native";
import {
  useFocusedInputHandler,
  useReanimatedFocusedInput,
} from "react-native-keyboard-controller";
import { useAnimatedReaction, useSharedValue } from "react-native-reanimated";
import type { CaretPosition } from "../../types";
import { caretClearance } from "../../utils";
/**
 * Tracks the space below a caret needed to reveal its entire native input.
 *
 * @param native - Whether TrueSheet owns the input; defaults to false.
 * @returns Required clearance below the caret in points.
 * @remarks Android TrueSheet caret coordinates need a collapsed-selection
 * correction. Measurement runs on the UI runtime and updates React when changed.
 * @internal
 */
export function useInputClearance(native = false) {
  const nativeAndroid = native && Platform.OS === "android";
  const { input } = useReanimatedFocusedInput();
  const caret = useSharedValue<CaretPosition>({ target: -1, y: 0 });
  const [clearance, setClearance] = useState(0);
  useFocusedInputHandler(
    {
      onSelectionChange(event) {
        "worklet";
        const { start, end } = event.selection;
        // Android's controller coordinates include half a line beyond TrueSheet's caret bottom.
        const correction =
          nativeAndroid && start.position === end.position
            ? (end.y - start.y) / 2
            : 0;
        caret.value = { target: event.target, y: end.y - correction };
      },
    },
    [],
  );
  useAnimatedReaction(
    () => {
      const focused = input.value;
      return focused?.target === caret.value.target
        ? caretClearance(focused.layout.height, caret.value.y)
        : 0;
    },
    (next, previous) => {
      if (next !== previous) scheduleOnRN(setClearance, next);
    },
  );
  return clearance;
}
