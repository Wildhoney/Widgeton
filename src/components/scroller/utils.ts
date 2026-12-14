import { createElement } from "react";
import type { ScrollViewProps } from "react-native";
import { KeyboardScroller } from "./index";
/**
 * Creates a keyboard-aware scroller without changing the list factory identity.
 *
 * @param props - Native scroll-view props forwarded by LegendList.
 * @returns A KeyboardScroller element reading live settings from context.
 * @internal
 */
export function renderKeyboardScroller(props: ScrollViewProps) {
  return createElement(KeyboardScroller, props);
}
