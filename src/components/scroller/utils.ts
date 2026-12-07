import { createElement } from "react";
import type { ScrollViewProps } from "react-native";
import { KeyboardScroller } from "./index";
export function renderKeyboardScroller(props: ScrollViewProps) {
  return createElement(KeyboardScroller, props);
}
