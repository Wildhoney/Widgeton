import type { LegendListRef } from "@legendapp/list/react-native";
import { NavigationContext } from "@react-navigation/native";
import {
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import {
  useKeyboardState,
  type KeyboardAwareScrollViewRef,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mode } from "../../types";
import type {
  LayoutHandle,
  SurfaceProps,
  WidgetId,
  FocusOptions,
  TargetRegistry,
  ViewInstance,
  MeasuredTarget,
  Widgets,
} from "../../types";
import {
  LayoutContext,
  TargetContext,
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

export function Surface<T extends Widgets>({
  native = false,
  listRef,
  handler,
  mode = Mode.Scroll,
  keyboardOffset = 16,
  ...props
}: SurfaceProps<T>) {
  const targets = useRef<TargetRegistry>(new Map());
  const frame = useRef<MeasuredTarget | null>(null);
  const localList = useRef<LegendListRef>(null);
  const list = listRef ?? localList;
  const viewport = useRef<ViewInstance>(null);
  const keyboardRef = useRef<KeyboardAwareScrollViewRef>(null);
  const insets = useSafeAreaInsets();
  const navigation = useContext(NavigationContext);
  const dialogs = useDialogs<T>();
  const keyboard = useKeyboardState();
  const window = useWindowDimensions();
  const geometry = safeGeometry(mode, insets, native);
  const [contentHeight, setContentHeight] = useState(0);
  const latest = useRef({ props, geometry, keyboard, window, native });
  latest.current = { props, geometry, keyboard, window, native };
  const controller = useMemo<LayoutHandle<T>>(() => {
    const requireList = () => {
      if (!list.current) throw new Error("Layout is not mounted.");
      return list.current;
    };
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
    const scroll: LayoutHandle<T>["scroll"] = async (id, position = "top") => {
      const current = latest.current;
      const widget = current.props.widgets.find((item) => item.id === id);
      if (!widget) throw new Error(`Unknown widget id: ${String(id)}`);
      await requireList().scrollToKey({
        key: widgetKey(widget),
        ...scrollAlignment(position, current.geometry, bottomInset()),
        animated: true,
      });
    };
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
      const target = (
        options.target ??
        widget?.target ??
        targets.current.get(id)
      )?.current;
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
      dialog: dialogs.dialog,
      scroll,
      focus: (id, options) => reveal(id, options, true),
      reveal: (id, options) => reveal(id, options),
      assureFocusedInputVisible: () =>
        keyboardRef.current?.assureFocusedInputVisible(),
      scrollToIndex: (options) =>
        requireList().scrollToIndex({
          ...options,
          viewOffset:
            (options.viewOffset ?? 0) +
            latest.current.geometry.scroll * (1 - (options.viewPosition ?? 0)) -
            bottomInset() * (options.viewPosition ?? 0),
        }),
      scrollToOffset: (options) => requireList().scrollToOffset(options),
      scrollToEnd: (options) => requireList().scrollToEnd(options),
      getScrollableNode: () => list.current?.getScrollableNode(),
      getNativeScrollRef: () => list.current?.getNativeScrollRef(),
      navigate(name, params) {
        if (!navigation)
          throw new Error("Mount Layout inside a navigator to navigate.");
        navigation.navigate(name, params);
      },
      goBack() {
        if (navigation?.canGoBack()) navigation.goBack();
      },
    };
  }, [dialogs, list, navigation]);
  useImperativeHandle(handler, () => controller, [controller]);
  const screen = (
    <Screen
      {...props}
      listRef={list}
      native={native}
      geometry={geometry}
      keyboardOffset={keyboardOffset}
      keyboardRef={keyboardRef}
      viewportRef={viewport}
      frameRef={frame}
      onContentHeight={setContentHeight}
    />
  );
  return (
    <LayoutContext.Provider value={controller}>
      <TargetContext.Provider value={targets.current}>
        {native ? (
          screen
        ) : (
          <Viewport
            contentHeight={contentHeight + geometry.viewport}
            style={{
              backgroundColor: StyleSheet.flatten(props.style)?.backgroundColor,
            }}
          >
            {screen}
          </Viewport>
        )}
      </TargetContext.Provider>
    </LayoutContext.Provider>
  );
}
