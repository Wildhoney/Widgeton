import { useCallback, useContext, useState } from "react";
import {
  KeyboardAwareScrollView,
  useFocusedInputHandler,
  useReanimatedFocusedInput,
} from "react-native-keyboard-controller";
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
} from "react-native-reanimated";
import type {
  CaretPosition,
  KeyboardScrollerProps,
  SetScrollRef,
} from "../../types";
import { caretClearance, ScrollSettings } from "../../utils";
export function KeyboardScroller({ ref, ...props }: KeyboardScrollerProps) {
  const { scrollRef, ...settings } = useContext(ScrollSettings);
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
  const attach = useCallback<SetScrollRef>(
    (value) => {
      if (scrollRef) scrollRef.current = value;
      const cleanup = typeof ref === "function" ? ref(value) : undefined;
      if (ref && typeof ref !== "function") ref.current = value;
      return () => {
        if (scrollRef?.current === value) scrollRef.current = null;
        if (typeof cleanup === "function") cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref?.current === value) ref.current = null;
      };
    },
    [ref, scrollRef],
  );
  return (
    <KeyboardAwareScrollView
      {...props}
      {...settings}
      bottomOffset={settings.bottomOffset + clearance}
      ref={attach}
    />
  );
}
