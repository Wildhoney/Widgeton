import { useCallback, useEffect, useRef } from "react";
import { findNodeHandle, useWindowDimensions } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import type { NativeInputScrollOptions, ViewInstance } from "../../types";
import { measure } from "../../utils";

/** Rechecks native dialog input geometry after keyboard layout, correcting only remaining overlap. */
export function useNativeInputScroll(options: NativeInputScrollOptions) {
  const { enabled } = options;
  const window = useWindowDimensions();
  const latest = useRef({ ...options, height: window.height });
  latest.current = { ...options, height: window.height };
  const assure = useCallback(async () => {
    const { enabled, targets, list, offset, windowOffset, height } =
      latest.current;
    const keyboard = KeyboardController.state();
    if (!enabled || keyboard.height <= 0 || !list.current) return;
    const target = [...targets.current.values()].find(
      (ref) =>
        ref.current &&
        findNodeHandle(ref.current as ViewInstance) === keyboard.target,
    )?.current;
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
