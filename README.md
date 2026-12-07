<div align="center">
  <img src="/media/logo.png" width="300" alt="Widgeton" />

[![Checks](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml/badge.svg)](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml)

</div>

> Typed widgets in one React Native list, with keyboard handling, native dialogs, and automatic setup.

The example uses your app’s `useComments` hook to fetch comment widgets, append pages, and track loading state.

```tsx
import type { ReactElement } from "react";
import { ActivityIndicator, Text } from "react-native";
import { Layout, Mode, useHandler, type Widgets as Item } from "widgeton";
import { useComments } from "./utils";

enum Widget {
  Comment,
  Loading,
}

type CommentWidget = Item<Widget.Comment, { body: string }>;
type LoadingWidget = Item<Widget.Loading, { active: boolean }>;
type Widgets = CommentWidget | LoadingWidget;

function render(item: Widgets): ReactElement | null {
  switch (item.type) {
    case Widget.Comment:
      return <Text>{item.props.body}</Text>;
    case Widget.Loading:
      return item.props.active ? <ActivityIndicator /> : null;
  }
}

function Screen(): ReactElement {
  const handler = useHandler<Widgets>();
  const comments = useComments();

  const widgets = [
    ...comments.items,
    {
      id: "more",
      type: Widget.Loading,
      props: { active: comments.loading },
    },
  ] satisfies Widgets[];

  return (
    <Layout<Widgets>
      handler={handler}
      widgets={widgets}
      render={render}
      mode={Mode.Scroll}
      offset={16}
      threshold={0.5}
      onThreshold={comments.hasMore ? comments.loadNextPage : undefined}
    />
  );
}
```

`onThreshold` receives `{ signal, distanceFromEnd }`. Forward the signal to your request; concurrent calls are deduplicated. `threshold: 0.5` triggers within half a viewport of the end. Remove the callback to stop loading and cancel pending work.

Widgets can also define `onThreshold`; a list-level callback takes priority. `dialog.open(widgets, { style, threshold, onThreshold })` uses the same settings, and `dialog.update(widgets)` replaces its list without reopening it.

Return your own components from `render`; they can use hooks. `useLayout<Widgets>()` exposes the same controls as `handler.current`, including `scroll`, `focus`, and `dialog.open` / `dialog.close`.

`offset` sets the space between the focused input and keyboard when scrolling is needed; it defaults to `0`.

Requires React 19 and the [native dependencies](./package.json). Providers are automatic. Try the [native forms example](./example/README.md) for keyboard handling, validation, safe-area modes, and drawers.
