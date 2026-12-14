import { createElement } from "react";
import type { Widget, WidgetRenderInfo } from "../../types";
import { WidgetItem } from "../item";
/**
 * Creates a memoized widget row using a stable LegendList callback.
 *
 * @typeParam T - Widget union supplied by the list.
 * @param info - LegendList render payload containing the widget.
 * @returns A WidgetItem element.
 * @internal
 */
export function renderWidgetItem<T extends Widget>({
  item,
}: WidgetRenderInfo<T>) {
  return createElement(WidgetItem, { widget: item });
}
