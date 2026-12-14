import type { LegendListRef } from "@legendapp/list/react-native";
import { NavigationContext } from "@react-navigation/native";
import {
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import {
  useKeyboardState,
  useReanimatedFocusedInput,
  type KeyboardAwareScrollViewRef,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mode } from "../../types";
import type {
  Handlers,
  ContentProps,
  WidgetId,
  FocusOptions,
  ViewInstance,
  MeasuredTarget,
  Widget,
} from "../../types";
import {
  SurfaceContext,
  keyboardOverlap,
  measure,
  nextFrame,
  safeGeometry,
  scrollAlignment,
  widgetKey,
  useDialogs,
} from "../../utils";
import { Screen } from "../screen";
import { Viewport } from "../viewport";
import { useNativeInputScroll } from "../../hooks/native-input-scroll/utils";

/**
 * Connects widget data, imperative controls, native targets, and viewport geometry.
 *
 * @typeParam T - Widget union for this local list.
 * @param props - Surface data, optional shared list ref, and native-sheet ownership.
 * @returns A measured viewport with local controls and a virtualized screen.
 * @remarks Targets come from widget data or per-call overrides. Dialog actions
 * share the parent registry, while scrolling and focus stay local to this list.
 * @internal
 */
export function Content<T extends Widget>({
  native = false,
  listRef,
  handler,
  mode = Mode.Underlay,
  offset = 0,
  ...props
}: ContentProps<T>) {
  const frame = useRef<MeasuredTarget | null>(null);
  const localList = useRef<LegendListRef>(null);
  const list = listRef ?? localList;
  const viewport = useRef<ViewInstance>(null);
  const keyboardRef = useRef<KeyboardAwareScrollViewRef>(null);
  const insets = useSafeAreaInsets();
  const navigation = useContext(NavigationContext);
  const dialogs = useDialogs();
  const keyboard = useKeyboardState();
  const window = useWindowDimensions();
  const geometry = safeGeometry(mode, insets, native);
  const assureNativeInputVisible = useNativeInputScroll({
    enabled: native && !props.horizontal,
    widgets: props.widgets,
    list,
    offset,
    windowOffset: insets.top,
  });
  const { update } = useReanimatedFocusedInput();
  useEffect(() => {
    if (native) return;
    const frame = requestAnimationFrame(() => void update());
    return () => cancelAnimationFrame(frame);
  }, [native, geometry.viewport, geometry.content, geometry.bottom, update]);
  const [contentHeight, setContentHeight] = useState(0);
  const latest = useRef({ props, geometry, keyboard, window, native });
  latest.current = { props, geometry, keyboard, window, native };
  const controller = useMemo<Handlers<T>>(() => {
    /** Requires a mounted local list before imperative scrolling. */
    const requireList = () => {
      if (!list.current) throw new Error("Surface is not mounted.");
      return list.current;
    };
    /** Computes live bottom occlusion without double-counting keyboard space. */
    const bottomInset = () => {
      const current = latest.current;
      const overlap = frame.current
        ? keyboardOverlap(
            frame.current.height,
            frame.current.y,
            current.window.height,
            current.keyboard.height,
          )
        : current.keyboard.height;
      return !current.native && current.keyboard.isVisible
        ? Math.max(current.geometry.bottom, overlap)
        : current.geometry.bottom;
    };
    /** Resolves a stable widget ID before delegating alignment to LegendList. */
    const scroll: Handlers<T>["scroll"] = async (id, position = "top") => {
      const current = latest.current;
      const widget = current.props.widgets.find((item) => item.id === id);
      if (!widget) throw new Error(`Unknown widget id: ${String(id)}`);
      await requireList().scrollToKey({
        key: widgetKey(widget),
        ...scrollAlignment(position, current.geometry, bottomInset()),
        animated: true,
      });
    };
    /** Mounts, optionally focuses, then aligns the requested native target. */
    const reveal = async (
      id: WidgetId,
      options: FocusOptions = {},
      focus = false,
    ) => {
      await scroll(id, options.position);
      await nextFrame();
      const widget = latest.current.props.widgets.find(
        (item) => item.id === id,
      );
      const target = (options.target ?? widget?.target)?.current;
      if (!target)
        throw new Error(`Widget ${String(id)} needs a mounted target ref.`);
      if (focus) {
        if (!target.focus)
          throw new Error("The selected target cannot receive focus.");
        target.focus();
        await nextFrame();
      }
      if (!viewport.current) return;
      const [element, frame] = await Promise.all([
        measure(target),
        measure(viewport.current),
      ]);
      const current = latest.current;
      const bottom =
        !current.native && current.keyboard.isVisible
          ? Math.max(
              current.geometry.bottom,
              frame.y +
                frame.height -
                (current.window.height - current.keyboard.height),
            )
          : current.geometry.bottom;
      const alignment = scrollAlignment(
        options.position ?? "top",
        current.geometry,
        bottom,
      );
      const offset =
        requireList().getState().scroll +
        element.y -
        frame.y -
        (frame.height - element.height) * alignment.viewPosition -
        alignment.viewOffset;
      await requireList().scrollToOffset({
        offset: Math.max(0, offset),
        animated: true,
      });
    };
    return {
      dialog: dialogs.actions,
      scroll,
      focus: (id, options) => reveal(id, options, true),
      reveal: (id, options) => reveal(id, options),
      assureFocusedInputVisible: () =>
        latest.current.native
          ? assureNativeInputVisible()
          : keyboardRef.current?.assureFocusedInputVisible(),
      scrollToIndex: (options) =>
        requireList().scrollToIndex({
          ...options,
          viewOffset:
            (options.viewOffset ?? 0) +
            latest.current.geometry.scroll * (1 - (options.viewPosition ?? 0)) -
            bottomInset() * (options.viewPosition ?? 0),
        }),
      scrollToOffset: (options) => requireList().scrollToOffset(options),
      scrollToEnd: (options) =>
        requireList().scrollToEnd({
          ...options,
          viewOffset:
            (options?.viewOffset ?? 0) -
            (latest.current.props.horizontal
              ? 0
              : bottomInset() - latest.current.geometry.bottom),
        }),
      getScrollableNode: () => list.current?.getScrollableNode(),
      getNativeScrollRef: () => list.current?.getNativeScrollRef(),
      navigate(name, params) {
        if (!navigation)
          throw new Error("Mount Surface inside a navigator to navigate.");
        navigation.navigate(name, params);
      },
      goBack() {
        if (navigation?.canGoBack()) navigation.goBack();
      },
    };
  }, [dialogs, list, navigation, assureNativeInputVisible]);
  useImperativeHandle(handler, () => controller, [controller]);
  const screen = (
    <Screen
      {...props}
      listRef={list}
      native={native}
      geometry={geometry}
      offset={offset}
      keyboardRef={keyboardRef}
      viewportRef={viewport}
      frameRef={frame}
      onContentHeight={setContentHeight}
    />
  );
  return (
    <SurfaceContext.Provider value={controller}>
      <Viewport
        native={native}
        contentHeight={contentHeight + geometry.viewport}
        windowOffset={native ? insets.top : 0}
        style={{
          backgroundColor: StyleSheet.flatten(props.style)?.backgroundColor,
        }}
      >
        {screen}
      </Viewport>
    </SurfaceContext.Provider>
  );
}
