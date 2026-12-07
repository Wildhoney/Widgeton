import { useCallback, useContext, useState } from "react";
import {
  KeyboardAwareScrollView,
  useFocusedInputHandler,
  useReanimatedFocusedInput,
  useKeyboardHandler,
} from "react-native-keyboard-controller";
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  useAnimatedRef,
  useScrollViewOffset,
} from "react-native-reanimated";
import type {
  CaretPosition,
  KeyboardScrollerProps,
  SetScrollRef,
} from "../../types";
import type { ScrollView } from "react-native";
import { caretClearance, ScrollSettings } from "../../utils";
export function KeyboardScroller({ ref, ...props }: KeyboardScrollerProps) {
  const { scrollRef, footerShift, ...settings } = useContext(ScrollSettings);
  const nativeRef = useAnimatedRef<ScrollView>();
  const scroll = useScrollViewOffset(nativeRef);
  const baseline = useSharedValue(0);
  const tracking = useSharedValue(false);
  const { input } = useReanimatedFocusedInput();
  const caret = useSharedValue<CaretPosition>({ target: -1, y: 0 });
  const [clearance, setClearance] = useState(0);
  useKeyboardHandler(
    {
      onStart(event) {
        "worklet";
        if (event.height > 0 && footerShift) {
          baseline.value = scroll.value - footerShift.value;
          tracking.value = true;
        }
      },
      onEnd(event) {
        "worklet";
        if (event.height === 0) {
          tracking.value = false;
          if (footerShift) footerShift.value = 0;
        }
      },
    },
    [footerShift],
  );
  useAnimatedReaction(
    () => (tracking.value ? scroll.value - baseline.value : null),
    (shift) => {
      if (footerShift && shift !== null) footerShift.value = shift;
    },
    [footerShift],
  );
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
      nativeRef(value);
      if (scrollRef) scrollRef.current = value;
      const cleanup = typeof ref === "function" ? ref(value) : undefined;
      if (ref && typeof ref !== "function") ref.current = value;
      return () => {
        if (nativeRef.current === value) nativeRef(null);
        if (scrollRef?.current === value) scrollRef.current = null;
        if (typeof cleanup === "function") cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref?.current === value) ref.current = null;
      };
    },
    [ref, scrollRef, nativeRef],
  );
  return (
    <KeyboardAwareScrollView
      {...props}
      {...settings}
      bottomOffset={settings.bottomOffset + clearance}
      onScrollBeginDrag={(event) => {
        tracking.value = false;
        props.onScrollBeginDrag?.(event);
      }}
      ref={attach}
    />
  );
}
