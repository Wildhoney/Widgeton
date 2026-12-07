import { createElement } from "react";
import type { Widget, WidgetRenderInfo } from "../../types";
import { WidgetItem } from "../widget-item";
export function renderWidgetItem<T extends Widget>({
  item,
}: WidgetRenderInfo<T>) {
  return createElement(WidgetItem, { widget: item });
}
