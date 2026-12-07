import { memo } from "react";
import type { Widget, WidgetItemProps, WidgetItemComponent } from "../../types";
import { useWidgetRenderer } from "../../utils";
export const WidgetItem = memo(function WidgetItem<T extends Widget>({
  widget,
}: WidgetItemProps<T>) {
  const render = useWidgetRenderer<T>();
  return <>{render(widget)}</>;
}) as WidgetItemComponent;
