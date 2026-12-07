import { useMemo, useState } from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import type { ScreenProps, Widgets } from "../../types";
import { ScrollSettings } from "../../utils";
import { renderKeyboardScroller } from "../scroller/utils";
import { InsetEdge } from "../inset-edge";
import { WidgetList } from "../widget-list";

export function Screen<T extends Widgets>({
  native,
  geometry,
  keyboardOffset,
  keyboardRef,
  viewportRef,
  frameRef,
  listRef,
  onContentHeight,
  ListHeaderComponent,
  ListFooterComponent,
  onContentSizeChange,
  ...props
}: ScreenProps<T>) {
  const window = useWindowDimensions();
  const [bottomGap, setBottomGap] = useState(0);
  const settings = useMemo(
    () => ({
      bottomOffset: keyboardOffset,
      extraKeyboardSpace: -Math.max(geometry.bottom, bottomGap),
      scrollRef: keyboardRef,
    }),
    [keyboardOffset, geometry.bottom, bottomGap, keyboardRef],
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
            listRef={listRef}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            onContentSizeChange={(width, height) => {
              onContentHeight(height);
              onContentSizeChange?.(width, height);
            }}
            ListHeaderComponent={
              <InsetEdge
                edge="top"
                inset={geometry.content}
                slot={ListHeaderComponent}
              />
            }
            ListFooterComponent={
              <InsetEdge
                edge="bottom"
                inset={geometry.bottom}
                slot={ListFooterComponent}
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
