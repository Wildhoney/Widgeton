import {
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import type { ContentMetrics, ScreenProps, Widgets } from "../../types";
import {
  contentSpacing,
  naturalContentHeight,
  ScrollSettings,
  ResizeContext,
} from "../../utils";
import { renderKeyboardScroller } from "../scroller/utils";
import { InsetEdge } from "../inset-edge";
import { WidgetList } from "../widget-list";

export function Screen<T extends Widgets>({
  native,
  geometry,
  offset,
  keyboardRef,
  viewportRef,
  frameRef,
  listRef,
  onContentHeight,
  ListHeaderComponent,
  ListFooterComponent,
  onContentSizeChange,
  alignItemsAtEnd,
  onMetricsChange,
  onReady,
  ...props
}: ScreenProps<T>) {
  const window = useWindowDimensions();
  const resizing = useContext(ResizeContext);
  const keyboardHeight = useKeyboardState((state) => state.height);
  const [bottomGap, setBottomGap] = useState(0);
  const flexFooter =
    (StyleSheet.flatten(props.ListFooterComponentStyle)?.flexGrow ?? 0) > 0;
  const keyboardSpace = !native && flexFooter && !resizing;
  const metrics = useRef<ContentMetrics>({ header: 0, footer: 0, native: 0 });
  const { padding, gap, minimum } = contentSpacing(props);
  const reportHeight = useCallback(() => {
    onContentHeight(
      !props.horizontal
        ? naturalContentHeight(listRef.current?.getState(), metrics.current, {
            padding,
            gap,
            minimum,
          })
        : metrics.current.native,
    );
  }, [props.horizontal, listRef, onContentHeight, padding, gap, minimum]);
  useLayoutEffect(() => {
    const state = listRef.current?.getState();
    const unsubscribe = state?.listen("totalSize", (items) => {
      metrics.current.items = items;
      reportHeight();
    });
    reportHeight();
    return unsubscribe;
  }, [listRef, reportHeight]);
  const settings = useMemo(
    () => ({
      enabled: !resizing,
      bottomOffset: offset,
      extraKeyboardSpace: keyboardSpace
        ? -keyboardHeight
        : -Math.max(geometry.bottom, bottomGap),
      scrollRef: keyboardRef,
    }),
    [
      resizing,
      offset,
      geometry.bottom,
      bottomGap,
      keyboardRef,
      keyboardSpace,
      keyboardHeight,
    ],
  );
  return (
    <ScrollSettings.Provider value={settings}>
      <View
        testID="widgeton-viewport"
        style={[styles.fill, { paddingTop: geometry.viewport }]}
      >
        <View
          ref={viewportRef}
          style={styles.fill}
          onLayout={() => {
            viewportRef.current?.measureInWindow((_x, y, _width, height) => {
              frameRef.current = { y, height };
              setBottomGap(Math.max(0, window.height - y - height));
            });
          }}
        >
          <WidgetList
            {...props}
            alignItemsAtEnd={alignItemsAtEnd}
            listRef={listRef}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            onContentSizeChange={(width, height) => {
              metrics.current.native = height;
              reportHeight();
              onContentSizeChange?.(width, height);
            }}
            onMetricsChange={onMetricsChange}
            onReady={() => {
              reportHeight();
              onReady?.();
            }}
            ListHeaderComponent={
              <InsetEdge
                edge="top"
                inset={geometry.content}
                slot={ListHeaderComponent}
                onHeight={(height) => {
                  metrics.current.header = height;
                  reportHeight();
                }}
              />
            }
            ListFooterComponent={
              <InsetEdge
                edge="bottom"
                inset={geometry.bottom}
                slot={ListFooterComponent}
                keyboardSpace={keyboardSpace}
                bottomGap={bottomGap}
                onHeight={(height) => {
                  metrics.current.footer = height;
                  reportHeight();
                }}
              />
            }
            renderScrollComponent={native ? undefined : renderKeyboardScroller}
          />
        </View>
      </View>
    </ScrollSettings.Provider>
  );
}
const styles = StyleSheet.create({ fill: { flex: 1 } });
