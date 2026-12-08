import { createElement } from "react";
import type { Widget, WidgetRenderInfo } from "../../types";
import { WidgetItem } from "../item";
/** Stable LegendList row factory that delegates rendering to the memoized widget component. */
export function renderWidgetItem<T extends Widget>({
  item,
}: WidgetRenderInfo<T>) {
  return createElement(WidgetItem, { widget: item });
}
