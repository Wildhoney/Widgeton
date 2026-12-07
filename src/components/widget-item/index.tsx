import { memo } from "react";
import type {
  Widgets,
  WidgetItemProps,
  WidgetItemComponent,
} from "../../types";
import { useWidgetRenderer } from "../../utils";
export const WidgetItem = memo(function WidgetItem<T extends Widgets>({
  widget,
}: WidgetItemProps<T>) {
  const render = useWidgetRenderer<T>();
  return <>{render(widget)}</>;
}) as WidgetItemComponent;
