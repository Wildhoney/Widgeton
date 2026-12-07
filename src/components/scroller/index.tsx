import { useCallback, useContext } from "react";
import {
  KeyboardAwareScrollView,
  useKeyboardHandler,
} from "react-native-keyboard-controller";
import {
  useAnimatedReaction,
  useSharedValue,
  useAnimatedRef,
  useScrollViewOffset,
} from "react-native-reanimated";
import type { KeyboardScrollerProps, SetScrollRef } from "../../types";
import type { ScrollView } from "react-native";
import { KeyboardHeightContext, ScrollSettings } from "../../utils";
import { useInputClearance } from "../../hooks/input-clearance/utils";
export function KeyboardScroller({ ref, ...props }: KeyboardScrollerProps) {
  const { scrollRef, footerShift, ...settings } = useContext(ScrollSettings);
  const keyboardHeight = useContext(KeyboardHeightContext);
  const nativeRef = useAnimatedRef<ScrollView>();
  const scroll = useScrollViewOffset(nativeRef);
  const baseline = useSharedValue(0);
  const tracking = useSharedValue(false);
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
        if (event.height === 0 && !keyboardHeight) {
          tracking.value = false;
          if (footerShift) footerShift.value = 0;
        }
      },
    },
    [footerShift, keyboardHeight],
  );
  useAnimatedReaction(
    () => ({
      shift: tracking.value ? scroll.value - baseline.value : null,
      height: keyboardHeight?.value ?? null,
    }),
    (current, previous) => {
      if (current.height === 0 && previous?.height && previous.height > 0) {
        tracking.value = false;
        if (footerShift) footerShift.value = 0;
      } else if (footerShift && current.shift !== null)
        footerShift.value = current.shift;
    },
    [footerShift, keyboardHeight],
  );
  const clearance = useInputClearance();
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
