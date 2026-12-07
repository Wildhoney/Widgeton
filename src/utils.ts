import { createContext, useContext, useLayoutEffect } from "react";
import { useRoute, type RouteProp } from "@react-navigation/native";
import { Mode } from "./types";
import type {
  DialogActions,
  LayoutHandle,
  NativeTarget,
  RouteParams,
  SafeGeometry,
  ScrollPosition,
  ScrollSettingsValue,
  Widgets,
  WidgetInventory,
  WidgetRenderer,
  TargetRegistry,
  TargetRef,
  WidgetId,
  MeasuredTarget,
} from "./types";

export const RendererContext = createContext<unknown>(null);
export const TargetContext = createContext<TargetRegistry | null>(null);
export const LayoutContext = createContext<unknown>(null);
export const EnvironmentContext = createContext(false);
export const DialogContext = createContext<unknown>(null);
export const ScrollSettings = createContext<ScrollSettingsValue>({
  bottomOffset: 16,
  extraKeyboardSpace: 0,
  scrollRef: undefined,
});
export function useLayout<T extends Widgets = Widgets>() {
  const layout = useContext(LayoutContext) as LayoutHandle<T> | null;
  if (!layout) throw new Error("useLayout must be used inside Layout widgets.");
  return layout;
}
export function useLayoutRoute() {
  return useRoute<RouteProp<Record<string, RouteParams | undefined>>>();
}
export function useWidgetRenderer<T extends Widgets>() {
  const render = useContext(RendererContext);
  if (typeof render !== "function")
    throw new Error("Widget rows need a Layout renderer.");
  return render as WidgetRenderer<T>;
}
export function useDialogs<T extends Widgets>() {
  const dialogs = useContext(DialogContext) as DialogActions<T> | null;
  if (!dialogs) throw new Error("Layout is missing its dialog host.");
  return dialogs;
}
export function widgetKey(widget: Widgets) {
  return `${typeof widget.id}:${String(widget.id)}`;
}
export function widgetType(widget: Widgets) {
  return String(widget.type);
}
export function inspectWidgets<T extends Widgets>(
  widgets: readonly T[],
): WidgetInventory<T> {
  const keys = new Set<string>();
  const loaders = new Map<string, T>();
  let lastLoader: T | undefined;
  for (const widget of widgets) {
    const key = widgetKey(widget);
    if (keys.has(key))
      throw new Error(`Duplicate widget id: ${String(widget.id)}`);
    keys.add(key);
    if (widget.onEndReached) {
      loaders.set(key, widget);
      lastLoader = widget;
    }
  }
  return { loaders, lastLoader };
}
export function safeGeometry(
  mode: Mode,
  insets: { top: number; bottom: number },
  native = false,
): SafeGeometry {
  if (native || mode === Mode.None)
    return { viewport: 0, content: 0, bottom: 0, scroll: 0 };
  const fixed = Boolean(mode & Mode.Offset);
  return {
    viewport: fixed ? insets.top : 0,
    content: fixed ? 0 : insets.top,
    bottom: insets.bottom,
    scroll: fixed ? 0 : insets.top,
  };
}
export function scrollAlignment(
  position: ScrollPosition,
  geometry: SafeGeometry,
  bottom = geometry.bottom,
) {
  const viewPosition =
    position === "bottom" ? 1 : position === "center" ? 0.5 : 0;
  return {
    viewPosition,
    viewOffset:
      geometry.scroll * (1 - viewPosition) -
      bottom * viewPosition +
      (typeof position === "number" ? position : 0),
  };
}
export function keyboardOverlap(
  height: number,
  top: number,
  windowHeight: number,
  keyboard: number,
) {
  "worklet";
  return Math.max(
    0,
    Math.min(height, top + height - (windowHeight - keyboard)),
  );
}
export function shouldResize(content: number, height: number, overlap: number) {
  "worklet";
  return height > 0 && content + overlap <= height;
}
export function measure(target: NativeTarget) {
  return new Promise<MeasuredTarget>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("The target could not be measured.")),
      1000,
    );
    target.measureInWindow((_x, y, _width, height) => {
      clearTimeout(timer);
      resolve({ y, height });
    });
  });
}
export function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

export function useWidgetTarget(id: WidgetId, target: TargetRef) {
  const targets = useContext(TargetContext);
  useLayoutEffect(() => {
    if (!targets)
      throw new Error("useWidgetTarget must be used inside Layout.");
    targets.set(id, target);
    return () => {
      if (targets.get(id) === target) targets.delete(id);
    };
  }, [id, target, targets]);
}
