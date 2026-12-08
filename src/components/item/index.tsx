import { memo } from "react";
import type { Widget, WidgetItemProps, WidgetItemComponent } from "../../types";
import { useWidgetRenderer } from "../../utils";
/** Memoized widget row. Renderer context updates still propagate while unchanged widget references skip parent renders. */
export const WidgetItem = memo(function WidgetItem<T extends Widget>({
  widget,
}: WidgetItemProps<T>) {
  const render = useWidgetRenderer<T>();
  return <>{render(widget)}</>;
}) as WidgetItemComponent;
