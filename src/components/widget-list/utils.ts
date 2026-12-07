import { createElement } from "react";
import type { Node, WidgetRenderInfo } from "../../types";
import { WidgetItem } from "../widget-item";
export function renderWidgetItem<T extends Node>({
  item,
}: WidgetRenderInfo<T>) {
  return createElement(WidgetItem, { widget: item });
}
