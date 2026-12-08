import { createContext, useContext, useLayoutEffect, useRef } from "react";
import { useRoute, type RouteProp } from "@react-navigation/native";
import { StyleSheet } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import { Mode } from "./types";
import type {
  DialogRegistry,
  DialogControls,
  Handlers,
  NativeTarget,
  RouteParams,
  SafeGeometry,
  ScrollPosition,
  ScrollSettingsValue,
  Widget,
  WidgetInventory,
  WidgetRenderer,
  TargetRegistry,
  TargetRef,
  WidgetId,
  MeasuredTarget,
  ContentMetrics,
  ContentSpacing,
  ListState,
  WidgetListProps,
} from "./types";

export const RendererContext = createContext<unknown>(null);
export const TargetContext = createContext<TargetRegistry | null>(null);
export const SurfaceContext = createContext<unknown>(null);
export const EnvironmentContext = createContext(false);
export const DialogContext = createContext<DialogRegistry | null>(null);
export const ResizeContext = createContext(false);
export const KeyboardHeightContext = createContext<SharedValue<number> | null>(
  null,
);
export const ScrollSettings = createContext<ScrollSettingsValue>({
  enabled: true,
  bottomOffset: 0,
  extraKeyboardSpace: 0,
  scrollRef: undefined,
});
export function useHandler<T extends Widget = Widget>() {
  return useRef<Handlers<T>>(null);
}
export function contentSpacing(
  props: Pick<
    WidgetListProps,
    "style" | "contentContainerStyle" | "columnWrapperStyle"
  >,
): ContentSpacing {
  const outer = StyleSheet.flatten(props.style) ?? {};
  const inner = StyleSheet.flatten(props.contentContainerStyle) ?? {};
  const columns = StyleSheet.flatten(props.columnWrapperStyle) ?? {};
  const number = (value: unknown) => (typeof value === "number" ? value : 0);
  const padding = [outer, inner].reduce(
    (total, style) =>
      total +
      number(style.paddingTop ?? style.paddingVertical ?? style.padding) +
      number(style.paddingBottom ?? style.paddingVertical ?? style.padding),
    0,
  );
  return {
    padding,
    gap: number(columns.rowGap ?? columns.gap ?? inner.rowGap ?? inner.gap),
    minimum: number(inner.minHeight),
  };
}
export function naturalContentHeight(
  state: ListState | undefined,
  metrics: ContentMetrics,
  spacing: ContentSpacing,
) {
  const last = (state?.data.length ?? 0) - 1;
  const measuredLast = last >= 0 ? state?.sizeAtIndex(last) : 0;
  const items =
    metrics.items ??
    (state && last < 0
      ? 0
      : state && measuredLast !== undefined
        ? state.positionAtIndex(last) - state.positionAtIndex(0) + measuredLast
        : undefined);
  if (items === undefined || !Number.isFinite(items)) return metrics.native;
  return Math.max(
    spacing.minimum,
    metrics.header +
      metrics.footer +
      spacing.padding +
      items -
      (last >= 0 ? spacing.gap : 0),
    0,
  );
}
export function useSurface<T extends Widget = Widget>() {
  const layout = useContext(SurfaceContext) as Handlers<T> | null;
  if (!layout)
    throw new Error("useSurface must be used inside Surface widgets.");
  return layout;
}
export function useSurfaceRoute() {
  return useRoute<RouteProp<Record<string, RouteParams | undefined>>>();
}
export function useWidgetRenderer<T extends Widget>() {
  const render = useContext(RendererContext);
  if (typeof render !== "function")
    throw new Error("Widget rows need a Surface renderer.");
  return render as WidgetRenderer<T>;
}
export function useDialogs() {
  const registry = useContext(DialogContext);
  if (!registry) throw new Error("Dialog must be mounted under Surface.");
  return registry;
}
export function createDialogRegistry(handler: unknown): DialogRegistry {
  const entries = new Map<WidgetId, DialogControls>();
  let active: DialogControls | undefined;
  let queue = Promise.resolve();
  const schedule = (operation: () => Promise<void>) => {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  };
  return {
    handler,
    dismissed(id) {
      if (active === entries.get(id)) active = undefined;
    },
    register(id, controls, owner) {
      if (owner !== undefined && owner !== handler)
        throw new Error("Dialog must use its parent Surface's handler.");
      if (entries.has(id))
        throw new Error(`Duplicate dialog id: ${String(id)}`);
      entries.set(id, controls);
      return () => {
        if (entries.get(id) === controls) entries.delete(id);
        if (active === controls) active = undefined;
      };
    },
    actions: {
      open: (id) =>
        schedule(async () => {
          const next = entries.get(id);
          if (!next) throw new Error(`Unknown dialog id: ${String(id)}`);
          if (active === next) return;
          if (active) await active.close();
          if (entries.get(id) !== next)
            throw new Error("Dialog unmounted before opening.");
          active = next;
          try {
            await next.open();
          } catch (error) {
            if (active === next) active = undefined;
            throw error;
          }
        }),
      close: () =>
        schedule(async () => {
          const current = active;
          if (current) await current.close();
          if (active === current) active = undefined;
        }),
      resize: (index) =>
        schedule(async () => {
          await active?.resize(index);
        }),
    },
  };
}
export function widgetKey(widget: Widget) {
  return `${typeof widget.id}:${String(widget.id)}`;
}
export function widgetType(widget: Widget) {
  return String(widget.type);
}
export function inspectWidgets<T extends Widget>(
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
    if (widget.onThreshold) {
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
  if (mode === Mode.None)
    return { viewport: 0, content: 0, bottom: 0, scroll: 0 };
  if (native)
    return { viewport: 0, content: 0, bottom: insets.bottom, scroll: 0 };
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
export function caretClearance(height: number, caret: number) {
  "worklet";
  return Math.max(0, height - Math.max(0, caret));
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
      throw new Error("useWidgetTarget must be used inside Surface.");
    targets.set(id, target);
    return () => {
      if (targets.get(id) === target) targets.delete(id);
    };
  }, [id, target, targets]);
}
