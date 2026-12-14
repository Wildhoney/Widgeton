import { createContext, useContext, useRef } from "react";
import { StyleSheet } from "react-native";
import { Mode } from "./types";
import type {
  DialogRegistry,
  DialogControls,
  Handlers,
  NativeTarget,
  SafeGeometry,
  ScrollPosition,
  ScrollSettingsValue,
  Widget,
  WidgetInventory,
  WidgetRenderer,
  WidgetId,
  MeasuredTarget,
  ContentMetrics,
  ContentSpacing,
  ListState,
  WidgetListProps,
} from "./types";

/** Shares the renderer without embedding JSX or render closures in widget data. */
export const RendererContext = createContext<unknown>(null);
/** Exposes the nearest surface controller to rendered widgets. */
export const SurfaceContext = createContext<unknown>(null);
/** Marks an existing Widgeton provider environment to avoid redundant native providers. */
export const EnvironmentContext = createContext(false);
/** Shares the parent surface dialog registry with declarative dialog children. */
export const DialogContext = createContext<DialogRegistry | null>(null);
/** Whether measured content fits above the keyboard; undefined while the viewport is unmeasured. */
export const ResizeContext = createContext<boolean | undefined>(undefined);
/** Passes keyboard settings into the stable LegendList scroll-component factory. */
export const ScrollSettings = createContext<ScrollSettingsValue>({
  enabled: true,
  bottomOffset: 0,
  extraKeyboardSpace: 0,
  scrollRef: undefined,
});
/**
 * Creates the imperative ref shared by a surface and its dialogs.
 *
 * @typeParam T - Widget union accepted by the surface renderer.
 * @returns A stable ref, initially null and populated while the surface mounts.
 */
export function useHandler<T extends Widget = Widget>() {
  return useRef<Handlers<T>>(null);
}
/**
 * Resolves numeric list spacing for natural content measurement.
 *
 * @param props - Outer, content-container, and column styles to flatten.
 * @returns Vertical padding, row gap, and minimum height in points.
 * @remarks Non-numeric spacing contributes zero.
 * @internal
 */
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
/**
 * Calculates content height without keyboard buffers or flexible footer space.
 *
 * @param state - List row measurements, when the list has mounted.
 * @param metrics - Measured item, safe-area header, footer, and native heights.
 * @param spacing - Numeric padding, row gap, and minimum content height.
 * @returns Natural height in points, or native height until rows are measurable.
 * @internal
 */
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
/**
 * Returns the controls for the surface or dialog rendering the current widget.
 *
 * @typeParam T - Widget union rendered by the nearest surface.
 * @returns Local list controls and the parent surface's shared dialog actions.
 * @throws If called outside a mounted surface's rendered content.
 * @remarks Dialog widgets receive their own list controls. Return a component
 * from the renderer to call this hook inside a row.
 */
export function useSurface<T extends Widget = Widget>() {
  const layout = useContext(SurfaceContext) as Handlers<T> | null;
  if (!layout)
    throw new Error("useSurface must be used inside Surface widgets.");
  return layout;
}
/**
 * Reads the renderer supplied to the nearest widget list.
 *
 * @typeParam T - Widget union understood by that renderer.
 * @returns The application's rendering callback.
 * @throws If a row has no enclosing renderer provider.
 * @internal
 */
export function useWidgetRenderer<T extends Widget>() {
  const render = useContext(RendererContext);
  if (typeof render !== "function")
    throw new Error("Widget rows need a Surface renderer.");
  return render as WidgetRenderer<T>;
}
/**
 * Reads the dialog registry owned by the enclosing surface.
 *
 * @returns Registrations and serialized presentation actions for this surface.
 * @throws If the caller is mounted outside a surface host.
 * @internal
 */
export function useDialogs() {
  const registry = useContext(DialogContext);
  if (!registry) throw new Error("Dialog must be mounted under Surface.");
  return registry;
}
/**
 * Creates a dialog registry that serializes presentation and dismissal.
 *
 * @param handler - Parent surface ref identity used to validate child ownership.
 * @returns A registry permitting one active dialog and recovering its queue
 * after rejected operations.
 * @remarks Registration rejects duplicate IDs and mismatched handlers. Opening
 * an unknown or unmounted dialog rejects the returned promise.
 * @internal
 */
export function createDialogRegistry(handler: unknown): DialogRegistry {
  const entries = new Map<WidgetId, DialogControls>();
  let active: DialogControls | undefined;
  let queue = Promise.resolve();
  /** Queues work without allowing a rejection to block the next action. */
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
    register(id, controls, owner, presented = false) {
      if (owner !== undefined && owner !== handler)
        throw new Error("Dialog must use its parent Surface's handler.");
      if (entries.has(id))
        throw new Error(`Duplicate dialog id: ${String(id)}`);
      entries.set(id, controls);
      if (presented) active = controls;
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
/**
 * Builds a LegendList key that distinguishes numeric IDs from string IDs.
 *
 * @param widget - Widget whose stable identity is required.
 * @returns The ID prefixed with its JavaScript type.
 * @internal
 */
export function widgetKey(widget: Widget) {
  return `${typeof widget.id}:${String(widget.id)}`;
}
/**
 * Groups list rows by their rendering discriminant.
 *
 * @param widget - Widget being classified by LegendList.
 * @returns Its type converted to a string.
 * @internal
 */
export function widgetType(widget: Widget) {
  return String(widget.type);
}
/**
 * Validates widget identities and discovers pagination callbacks.
 *
 * @typeParam T - Widget union being inspected.
 * @param widgets - Ordered widgets for one list.
 * @returns Loaders indexed by list key and the last loader as a fallback.
 * @throws If two widgets in the same list share an ID.
 * @internal
 */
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
/**
 * Allocates safe-area spacing without changing keyboard avoidance.
 *
 * @param mode - Edge, scrolling underlay, or contained viewport behavior.
 * @param insets - Current top and bottom system insets in points.
 * @param native - Whether this is an overlay dialog; defaults to false.
 * @returns Viewport, content, bottom, and scroll-alignment insets.
 * @remarks Edge mode and native overlay dialogs return zero for every inset.
 * Dialog content does not inherit the underlying screen's system-bar spacing.
 * @internal
 */
export function safeGeometry(
  mode: Mode,
  insets: {
    /** Live top system safe-area inset in points. */
    top: number;
    /** Live bottom safe-area space after the final list item. */
    bottom: number;
  },
  native = false,
): SafeGeometry {
  if (native || mode === Mode.Edge)
    return { viewport: 0, content: 0, bottom: 0, scroll: 0 };
  const fixed = Boolean(mode & Mode.Contained);
  return {
    viewport: fixed ? insets.top : 0,
    content: fixed ? 0 : insets.top,
    bottom: insets.bottom,
    scroll: fixed ? 0 : insets.top,
  };
}
/**
 * Converts widget alignment to LegendList positioning options.
 *
 * @param position - Named alignment or distance from the viewport top in points.
 * @param geometry - Safe-area allocation for the current surface.
 * @param bottom - Occluded bottom space; defaults to the bottom safe-area inset.
 * @returns A relative view position and signed offset in points.
 * @internal
 */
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
/**
 * Calculates the portion of a viewport covered by the keyboard.
 *
 * @param height - Viewport height in points.
 * @param top - Viewport top in screen coordinates.
 * @param windowHeight - Full screen height in points.
 * @param keyboard - Keyboard height measured from the screen bottom.
 * @returns Overlap clamped between zero and the viewport height.
 * @remarks Callable from the Reanimated UI runtime.
 * @internal
 */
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
/**
 * Calculates clearance needed below a caret to reveal its entire input.
 *
 * @param height - Focused input height in points.
 * @param caret - Caret bottom relative to the input top.
 * @returns Remaining input height, clamped to a non-negative value.
 * @remarks Callable from the Reanimated UI runtime.
 * @internal
 */
export function caretClearance(height: number, caret: number) {
  "worklet";
  return Math.max(0, height - Math.max(0, caret));
}
/**
 * Checks whether content fits above the keyboard without scrolling.
 *
 * @param content - Natural content height, excluding flexible filler.
 * @param height - Measured viewport height in points.
 * @param overlap - Keyboard overlap within that viewport.
 * @returns Whether the viewport can contract around the content.
 * @remarks Callable from the Reanimated UI runtime.
 * @internal
 */
export function shouldResize(content: number, height: number, overlap: number) {
  "worklet";
  return height > 0 && content + overlap <= height;
}
/**
 * Measures a mounted native element in screen coordinates.
 *
 * @param target - Native element supporting measureInWindow.
 * @returns A promise resolving to vertical origin and height in points.
 * @throws The returned promise rejects if measurement takes over one second.
 * @internal
 */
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
/**
 * Waits for the next JavaScript animation frame before measuring native layout.
 *
 * @returns A promise resolved by requestAnimationFrame.
 * @internal
 */
export function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
