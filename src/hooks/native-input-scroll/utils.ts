import { useCallback, useEffect, useRef } from "react";
import { findNodeHandle, useWindowDimensions } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import type { NativeInputScrollOptions, ViewInstance } from "../../types";
import { measure } from "../../utils";

/**
 * Corrects remaining input overlap after TrueSheet handles keyboard layout.
 *
 * @param options - Current widget targets, native list ref, and coordinate offsets.
 * @returns A stable callback rechecking the focused target's full bounds.
 * @remarks Stale measurements are discarded if focus or keyboard visibility
 * changes. Native scroll bypasses temporarily stale LegendList clamping bounds.
 * @internal
 */
export function useNativeInputScroll(options: NativeInputScrollOptions) {
  const { enabled } = options;
  const window = useWindowDimensions();
  const latest = useRef({ ...options, height: window.height });
  latest.current = { ...options, height: window.height };
  /** Discards measurements if the keyboard closes or focus moves while awaiting native geometry. */
  const assure = useCallback(async () => {
    const { enabled, widgets, list, offset, windowOffset, height } =
      latest.current;
    const keyboard = KeyboardController.state();
    if (!enabled || keyboard.height <= 0 || !list.current) return;
    const target = widgets.find(
      (widget) =>
        widget.target?.current &&
        findNodeHandle(widget.target.current as ViewInstance) ===
          keyboard.target,
    )?.target?.current;
    if (!target) return;
    const box = await measure(target);
    const current = KeyboardController.state();
    if (
      current.height <= 0 ||
      current.target !== keyboard.target ||
      !list.current
    )
      return;
    const overlap =
      box.y + box.height + offset + windowOffset - (height - current.height);
    // Native keyboard insets can be ready before LegendList updates its clamping range.
    if (overlap > 0)
      list.current.getNativeScrollRef()?.scrollTo({
        y: list.current.getState().scroll + overlap,
        animated: true,
      });
  }, []);
  /** Converts measurement failures during unmount into an inert visibility check. */
  const recheck = useCallback(() => {
    void assure().catch(() => {});
  }, [assure]);
  useEffect(() => {
    if (!enabled) return;
    const subscription = KeyboardEvents.addListener("keyboardDidShow", recheck);
    return () => subscription.remove();
  }, [enabled, recheck]);
  return recheck;
}
