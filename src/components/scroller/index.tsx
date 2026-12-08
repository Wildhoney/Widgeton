import { scheduleOnRN } from "react-native-worklets";
import { useSharedValue } from "react-native-reanimated";
import { useCallback, useContext, useRef } from "react";
import {
  KeyboardAwareScrollView,
  KeyboardController,
  useReanimatedFocusedInput,
  useKeyboardHandler,
  type KeyboardAwareScrollViewRef,
} from "react-native-keyboard-controller";
import type { KeyboardScrollerProps, SetScrollRef } from "../../types";
import { ScrollSettings } from "../../utils";
import { useInputClearance } from "../../hooks/input-clearance/utils";
/** Adds focused-input scrolling and a keyboard-height tail buffer while forwarding list refs and touch callbacks. */
export function KeyboardScroller({ ref, ...props }: KeyboardScrollerProps) {
  const { scrollRef, ...settings } = useContext(ScrollSettings);
  const clearance = useInputClearance();
  const local = useRef<KeyboardAwareScrollViewRef>(null);
  const height = useSharedValue(KeyboardController.state().height);
  const opening = useSharedValue(false);
  /** Rechecks native geometry once after a keyboard opening, including retained-focus sessions. */
  const assure = useCallback(() => {
    local.current?.assureFocusedInputVisible();
  }, []);
  useKeyboardHandler(
    {
      onStart(event) {
        "worklet";
        opening.value = height.value === 0 && event.height > 0;
      },
      onEnd(event) {
        "worklet";
        height.value = event.height;
        if (opening.value && event.height > 0) scheduleOnRN(assure);
        opening.value = false;
      },
    },
    [],
  );
  const { update } = useReanimatedFocusedInput();
  const attach = useCallback<SetScrollRef>(
    (value) => {
      local.current = value;
      if (scrollRef) scrollRef.current = value;
      const cleanup = typeof ref === "function" ? ref(value) : undefined;
      if (ref && typeof ref !== "function") ref.current = value;
      return () => {
        if (local.current === value) local.current = null;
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
      mode="layout"
      bottomOffset={settings.bottomOffset + clearance}
      onTouchStart={(event) => {
        if (!KeyboardController.isVisible()) void update();
        props.onTouchStart?.(event);
      }}
      ref={attach}
    />
  );
}
