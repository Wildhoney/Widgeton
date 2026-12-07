import { createElement } from "react";
import type { Widgets, WidgetRenderInfo } from "../../types";
import { WidgetItem } from "../widget-item";
export function renderWidgetItem<T extends Widgets>({
  item,
}: WidgetRenderInfo<T>) {
  return createElement(WidgetItem, { widget: item });
}
