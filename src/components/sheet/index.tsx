import { TrueSheet } from "@lodev09/react-native-true-sheet";
import type { LegendListRef } from "@legendapp/list/react-native";
import { useRef } from "react";
import { StyleSheet } from "react-native";
import type { SheetProps, Widgets } from "../../types";
import { Mode } from "../../types";
import { Surface } from "../surface";
export function Sheet<T extends Widgets>({
  version,
  widgets,
  render,
  options,
  name,
  sheetRef,
  onDismiss,
}: SheetProps<T>) {
  const list = useRef<LegendListRef>(null);
  const {
    listProps,
    render: dialogRenderer,
    scrollableOptions,
    style,
    offset = 0,
    threshold,
    onThreshold,
    onLoadError,
    ...sheetProps
  } = options;
  const mode = listProps?.mode ?? Mode.Scroll;
  return (
    <TrueSheet
      detents={[0.6, 1]}
      {...sheetProps}
      name={name}
      ref={sheetRef}
      style={styles.fill}
      backgroundColor={
        sheetProps.backgroundColor ?? StyleSheet.flatten(style)?.backgroundColor
      }
      scrollableRef={list}
      insetAdjustment={mode === Mode.None ? "never" : "automatic"}
      scrollableOptions={{
        contentInsetAdjustment: mode === Mode.None ? "never" : "automatic",
        keyboardScrollOffset: offset,
        ...scrollableOptions,
      }}
      onDidDismiss={onDismiss}
    >
      <Surface
        key={version}
        {...listProps}
        offset={offset}
        widgets={widgets}
        style={style}
        threshold={threshold}
        onThreshold={onThreshold}
        onLoadError={onLoadError}
        render={dialogRenderer ?? render}
        native
        listRef={list}
      />
    </TrueSheet>
  );
}
const styles = StyleSheet.create({ fill: { flex: 1 } });
