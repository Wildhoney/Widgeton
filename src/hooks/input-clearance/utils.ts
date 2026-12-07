import { useState } from "react";
import {
  useFocusedInputHandler,
  useReanimatedFocusedInput,
} from "react-native-keyboard-controller";
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
} from "react-native-reanimated";
import type { CaretPosition } from "../../types";
import { caretClearance } from "../../utils";
export function useInputClearance() {
  const { input } = useReanimatedFocusedInput();
  const caret = useSharedValue<CaretPosition>({ target: -1, y: 0 });
  const [clearance, setClearance] = useState(0);
  useFocusedInputHandler(
    {
      onSelectionChange(event) {
        "worklet";
        caret.value = { target: event.target, y: event.selection.end.y };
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
      if (next !== previous) runOnJS(setClearance)(next);
    },
  );
  return clearance;
}
