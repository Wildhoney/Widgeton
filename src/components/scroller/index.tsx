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
/**
 * Adds focused-input scrolling to a regular surface's native scroll view.
 *
 * @param props - Native scroll callbacks and React 19 ref forwarded by LegendList.
 * @returns A Keyboard Controller scroll view with full-input clearance.
 * @remarks Callback-ref cleanup is preserved. Retained input focus is rechecked
 * when the keyboard reopens. TrueSheet dialogs use their native scroller instead.
 * @internal
 */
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
  /** Shares the native scroller with LegendList and the controller while preserving ref cleanup. */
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
