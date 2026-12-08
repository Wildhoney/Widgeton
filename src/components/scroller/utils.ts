import { createElement } from "react";
import type { ScrollViewProps } from "react-native";
import { KeyboardScroller } from "./index";
/** Stable LegendList scroll-component factory, avoiding remounts as keyboard settings change. */
export function renderKeyboardScroller(props: ScrollViewProps) {
  return createElement(KeyboardScroller, props);
}
