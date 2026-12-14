<div align="center">
  <img src="/media/logo.png" width="300" alt="Widgeton" />

[![Checks](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml/badge.svg)](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml)

</div>

> Typed widgets in one React Native list, with keyboard handling, native dialogs, and automatic setup.

The example uses your app’s `useComments` hook to fetch comment widgets, append pages, and track loading state.

```tsx
import type { ReactElement } from "react";
import { ActivityIndicator, Button, Text } from "react-native";
import { Surface, Dialog, Mode, useHandler, type Widget } from "widgeton";
import { useComments } from "./utils";

enum Id {
  Comments,
}

enum Type {
  OpenComments,
  Comment,
  Loading,
}

type CommentWidget = Widget<Type.Comment, { body: string }>;
type LoadingWidget = Widget<Type.Loading, { active: boolean }>;
type OpenCommentsWidget = Widget<Type.OpenComments, { onPress: () => void }>;
type Widgets = OpenCommentsWidget | CommentWidget | LoadingWidget;

function render(item: Widgets): ReactElement | null {
  switch (item.type) {
    case Type.OpenComments:
      return <Button title="Open comments" onPress={item.props.onPress} />;
    case Type.Comment:
      return <Text>{item.props.body}</Text>;
    case Type.Loading:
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
      type: Type.Loading,
      props: { active: comments.loading },
    },
  ] satisfies Widgets[];

  return (
    <Surface<Widgets>
      handler={handler}
      widgets={[
        {
          id: "open-comments",
          type: Type.OpenComments,
          props: {
            onPress: () => void handler.current?.dialog.open(Id.Comments),
          },
        },
        ...widgets,
      ]}
      render={render}
      mode={Mode.Underlay}
      offset={16}
      threshold={0.5}
      onThreshold={comments.hasMore ? comments.loadNextPage : undefined}
    >
      <Dialog
        id={Id.Comments}
        handler={handler}
        widgets={widgets}
        render={render}
        offset={16}
        threshold={0.5}
        onThreshold={comments.hasMore ? comments.loadNextPage : undefined}
      />
    </Surface>
  );
}
```

`onThreshold` receives `{ signal, distanceFromEnd }`. Forward the signal to your request; concurrent calls are deduplicated. `threshold: 0.5` triggers within half a viewport of the end. Remove the callback to stop loading and cancel pending work.

Widgets can also define `onThreshold`; a list-level callback takes priority. Nested `Dialog` components use the same list props. Give each an enum id and the shared handler, then call `handler.current?.dialog.open(Id.Comments)`. Only one drawer opens at a time; changing its props updates the content.

Return your own components from `render`; they can use hooks. `useSurface<Widgets>()` exposes the same controls as `handler.current`, including `scroll`, `focus`, and `dialog.open` / `dialog.close`.

`Mode.Edge` disables safe-area padding. `Mode.Underlay` starts inside the safe area and scrolls behind the top bar. `Mode.Contained` keeps content below it.

Dialogs overlay app navigation. TrueSheet handles the device’s bottom safe area in Underlay and Contained modes; Edge disables it. Widgeton adds no duplicate inset. Keyboard avoidance still works.

For `focus` or `reveal`, set the widget’s `target` to the ref attached to its native input. No registration hook is required.

`offset` sets the space between the focused input and keyboard when scrolling is needed; it defaults to `0`.

When the keyboard closes, a dialog restores its previous height and any automatic scrolling. A manual drag keeps the position you chose.

Requires React 19 and the [native dependencies](./package.json). Providers are automatic. Try the [cat example](./example/README.md) for an infinite photo feed and a profile drawer.
