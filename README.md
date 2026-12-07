<div align="center">
  <img src="/media/logo.png" width="300" alt="Widgeton" />

[![Checks](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml/badge.svg)](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml)

</div>

> Typed widgets in one React Native list, with keyboard handling, native dialogs, and automatic setup.

The example uses your app’s `useFeed` hook to fetch pages, append items, and track loading state.

```tsx
import { useRef } from "react";
import { ActivityIndicator, Text } from "react-native";
import { Layout, Mode, type Handlers, type Widgets as Widget } from "widgeton";
import { useFeed } from "./utils";

type TextWidget = Widget<"text", { text: string }>;
type LoadingWidget = Widget<"loading", { active: boolean }>;
type Widgets = TextWidget | LoadingWidget;

function render(item: Widgets) {
  switch (item.type) {
    case "text":
      return <Text>{item.props.text}</Text>;
    case "loading":
      return item.props.active ? <ActivityIndicator /> : null;
  }
}

function Screen() {
  const handler = useRef<Handlers<Widgets>>(null);
  const { items, loading, hasMore, loadNextPage } = useFeed();

  const widgets = [
    ...items,
    {
      id: "more",
      type: "loading",
      props: { active: loading },
    },
  ] satisfies Widgets[];

  return (
    <Layout<Widgets>
      handler={handler}
      widgets={widgets}
      render={render}
      mode={Mode.Scroll}
      threshold={0.5}
      onThreshold={hasMore ? loadNextPage : undefined}
    />
  );
}
```

`onThreshold` receives `{ signal, distanceFromEnd }`. Forward the signal to your request; concurrent calls are deduplicated. `threshold: 0.5` triggers within half a viewport of the end. Remove the callback to stop loading and cancel pending work.

Widgets can also define `onThreshold`; a list-level callback takes priority. `dialog.open(widgets, { style, threshold, onThreshold })` uses the same settings, and `dialog.update(widgets)` replaces its list without reopening it.

Return your own components from `render`; they can use hooks. `useLayout<Widgets>()` exposes the same controls as `handler.current`, including `scroll`, `focus`, and `dialog.open` / `dialog.close`.

Requires React 19 and the [native dependencies](./package.json). Providers are automatic. See the [complete native example](./example/README.md) for app state, pagination, and CRUD.
