import { memo } from "react";
import type { Widget, WidgetItemProps, WidgetItemComponent } from "../../types";
import { useWidgetRenderer } from "../../utils";
/**
 * Renders one memoized row through the enclosing list's renderer.
 *
 * @typeParam T - Widget union accepted by the renderer.
 * @param props - Widget data whose reference determines memoization.
 * @returns Application content without an additional native wrapper.
 * @remarks Renderer context updates propagate even when the widget is unchanged.
 * @internal
 */
export const WidgetItem = memo(function WidgetItem<T extends Widget>({
  widget,
}: WidgetItemProps<T>) {
  const render = useWidgetRenderer<T>();
  return <>{render(widget)}</>;
}) as WidgetItemComponent;
