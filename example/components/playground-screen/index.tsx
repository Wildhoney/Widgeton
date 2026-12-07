import { useCallback, useMemo, useRef, useState } from "react";
import { Layout, Mode, type Handlers } from "widgeton";
import { Widget, type Widgets } from "../../types";
import { render } from "../../registry/utils";
const sections = Array.from(
  { length: 12 },
  (_, index) =>
    ({
      id: `section-${index}`,
      type: Widget.DemoText,
      props: {
        title:
          index === 5 ? "Scroll target" : `A little more space ${index + 1}`,
        body:
          index === 5
            ? "The alignment buttons place this widget at the top, center, bottom, or 100px from the top."
            : "Keep scrolling, or use the controls below to jump back to the field. Each pastel section is its own widget with its own padding.",
        color: ["#F4E5E8", "#E2EEDC", "#EEE3F6"][index % 3]!,
      },
    }) as const,
);
export function PlaygroundScreen() {
  const handler = useRef<Handlers<Widgets>>(null);
  const [mode, setMode] = useState(Mode.Scroll);
  const [long, setLong] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [listHeight, setListHeight] = useState(0);
  const toggle = useCallback(() => setLong((value) => !value), []);
  const widgets = useMemo(
    () =>
      [
        {
          id: "play-input",
          type: Widget.PlaygroundInput,
          props: { mode, long, setMode, toggle },
        },
        ...(long ? sections : []),
        {
          id: "play-end",
          type: Widget.PlaygroundTools,
          props: {
            mode,
            long,
            setMode,
            toggle,
            measurements: `Content ${Math.round(contentHeight)} / viewport ${Math.round(listHeight)}`,
          },
        },
      ] satisfies readonly Widgets[],
    [mode, long, toggle, contentHeight, listHeight],
  );
  return (
    <Layout<Widgets>
      handler={handler}
      widgets={widgets}
      render={render}
      mode={mode}
      style={{
        backgroundColor: "#E3EAF6",
        borderBottomWidth: 2,
        borderBottomColor: "#97AFE4",
      }}
      keyboardShouldPersistTaps="handled"
      estimatedItemSize={120}
      onContentSizeChange={(_width, height) => setContentHeight(height)}
      onLayout={({ nativeEvent }) => setListHeight(nativeEvent.layout.height)}
    />
  );
}
