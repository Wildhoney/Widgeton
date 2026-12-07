<div align="center">
  <img src="/media/logo.png" width="300" alt="Widgeton" />

[![Checks](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml/badge.svg)](https://github.com/Wildhoney/Widgeton/actions/workflows/checks.yml)

</div>

> Typed React Native layouts built from one virtualized list of widgets, with animated keyboard handling and native dialogs.

> **[Explore the native example →](./example/README.md)**

## Contents

1. [Benefits](#benefits)
1. [Getting started](#getting-started)
1. [Widget data](#widget-data)
1. [Layout context](#layout-context)
1. [Infinite scrolling](#infinite-scrolling)
1. [Dialogs](#dialogs)
1. [Scrolling, focus, and validation](#scrolling-focus-and-validation)
1. [Edge-to-edge and keyboard behavior](#edge-to-edge-and-keyboard-behavior)
1. [Rendering and performance](#rendering-and-performance)
1. [Example and development](#example-and-development)

The [`example/`](./example/) directory contains a native task app with routing, persisted CRUD, paginated widgets, and ref-driven dialogs.

## Benefits

- One infinite [LegendList](https://legendapp.com/open-source/list/) per surface: headings, forms, buttons, and records share the same scroll content.
- Discriminated widget unions preserve the relationship between each `type` and its `props`.
- Memoized rows and stable native rendering adapters avoid repeating work for unchanged items.
- A scoped `useLayout()` hook exposes the same controls as the imperative handler.
- Native dialogs inherit the owning Layout’s renderer and contain their own list.
- Keyboard animation and focused-input scrolling work together on regular screens.
- Insets follow native safe areas, including Android navigation changes, independently of content padding.
- Pagination requests are deduplicated and receive cancellation signals.
- TypeScript 7 source is consumed directly by Metro.

## Getting started

Install `widgeton` and its native peers: React 19, React Native, `@lodev09/react-native-true-sheet`, `react-native-keyboard-controller`, `react-native-reanimated`, `react-native-safe-area-context`, and `react-native-screens`. Follow their native installation instructions, including Worklets/Babel configuration for your Reanimated version, then rebuild your app.

Mount `LayoutProvider` around your navigator once. Layout provides a fallback provider for standalone use.

Define your item union, keep the renderer at module scope, and pass a handler when you need imperative controls:

```tsx
import { useRef } from "react";
import { Text } from "react-native";
import { Layout, Mode, type Handlers, type Widgets } from "widgeton";

type AppWidgets =
  Widgets<"header", { title: string }> | Widgets<"note", { body: string }>;

const widgets = [
  { id: "title", type: "header", props: { title: "My notes" } },
  { id: "note", type: "note", props: { body: "A little thought" } },
] as const satisfies readonly AppWidgets[];

// Module scope keeps the renderer's reference stable.
function render(item: AppWidgets) {
  switch (item.type) {
    case "header":
      return <Text>{item.props.title}</Text>;
    case "note":
      return <Text>{item.props.body}</Text>;
  }
}

function Screen() {
  const handler = useRef<Handlers<AppWidgets>>(null);

  return (
    <Layout<AppWidgets>
      handler={handler}
      widgets={widgets}
      render={render}
      mode={Mode.Scroll}
    />
  );
}
```

See [Infinite scrolling](#infinite-scrolling) for a complete `Screen` that loads and appends pages.

## Widget data

`Widgets<Type, Props>` describes an item, while `Layout<T>` preserves your full item union through list callbacks, the renderer, and the handler. Each item has a unique string or numeric `id`, a `type`, `props`, and optional `target` and `onEndReached` fields. Rendering belongs to the Layout’s `render(item)` function.

`Layout` is a normal generic function component targeting React 19. Pass a ref through `handler`; `useImperativeHandle` exposes its controls.

## Layout context

Widget components can use hooks normally. Return their JSX from `render(item)` so React owns each component and its state:

```tsx
import { Button } from "react-native";
import { useLayout } from "widgeton";

function OpenNotes() {
  const layout = useLayout<AppWidgets>();

  return (
    <Button
      title="Open notes"
      onPress={() =>
        void layout.dialog.open([
          {
            id: "dialog-note",
            type: "note",
            props: { body: "Inside a dialog" },
          },
        ])
      }
    />
  );
}
```

Include this component in your app’s renderer for the appropriate widget type. `useLayout<AppWidgets>()` returns the same `Handlers<AppWidgets>` object exposed by that surface’s `handler` prop. Call hooks inside returned components rather than inside the render callback itself.

Inside a dialog, scrolling and focusing target that dialog’s list; its `dialog` namespace is shared with the owning Layout. Separate native routes can each mount a Layout with their own handler. Specify the hook’s generic explicitly because React context cannot infer a parent JSX component’s type parameter.

## Infinite scrolling

Keep loaded items in state and append each page without recreating earlier items. A final pagination widget provides the loading state and `onEndReached` callback.

This example assumes an app-owned API adapter with the following contract. Its `signal` should be forwarded to `fetch` or your HTTP client:

```ts
type Note = { id: string; body: string };
type Page = { items: Note[]; nextCursor: string | null };

// Implement this adapter for your API; null requests the first page.
declare function fetchPage(
  cursor: string | null,
  options: { signal: AbortSignal },
): Promise<Page>;
```

Wire that adapter into the Layout like this:

```tsx
import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Text } from "react-native";
import {
  Layout,
  Mode,
  type EndReachedInfo,
  type Handlers,
  type Widgets,
} from "widgeton";

type NoteWidget = Widgets<"note", { body: string }>;
type AppWidgets =
  | NoteWidget
  | Widgets<
      "pagination",
      {
        loading: boolean;
        hasMore: boolean;
        error: string | null;
      }
    >;

function render(item: AppWidgets) {
  switch (item.type) {
    case "note":
      return <Text>{item.props.body}</Text>;
    case "pagination":
      if (item.props.error) return <Text>{item.props.error}</Text>;
      if (item.props.loading) return <ActivityIndicator />;
      return (
        <Text>
          {item.props.hasMore ? "Scroll for more" : "All notes loaded"}
        </Text>
      );
  }
}

function Screen() {
  const handler = useRef<Handlers<AppWidgets>>(null);
  const [notes, setNotes] = useState<NoteWidget[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMore = useCallback(
    async ({ signal }: EndReachedInfo) => {
      if (!hasMore) return;
      setLoading(true);

      try {
        const page = await fetchPage(cursor, { signal });
        if (signal.aborted) return;

        const nextPage = page.items.map(
          (note) =>
            ({
              id: `note:${note.id}`,
              type: "note",
              props: { body: note.body },
            }) satisfies NoteWidget,
        );

        setNotes((current) => [...current, ...nextPage]);
        setCursor(page.nextCursor);
        setHasMore(page.nextCursor !== null);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [cursor, hasMore],
  );

  const widgets = useMemo(
    () =>
      [
        ...notes,
        {
          id: "pagination",
          type: "pagination",
          props: { loading, hasMore, error },
          onEndReached: hasMore && !error ? loadMore : undefined,
        },
      ] satisfies readonly AppWidgets[],
    [notes, loading, hasMore, error, loadMore],
  );

  return (
    <Layout<AppWidgets>
      handler={handler}
      widgets={widgets}
      render={render}
      mode={Mode.Scroll}
      onEndReachedThreshold={0.5}
      onLoadError={() => setError("Could not load more notes")}
    />
  );
}
```

The initial pagination row can trigger the first request when the list is laid out. Later end events request subsequent pages. Setting `hasMore` to false removes the loader callback, while the pagination widget remains an ordinary item in the same list.

LegendList’s end event invokes the last widget with an `onEndReached` handler, even when other widgets follow it. Concurrent requests for that widget are suppressed. Unmounting or removing its loader aborts the signal. Catch failures with `onLoadError` and provide your app’s error and retry UI; the example above pauses automatic loading after an error.

Standard LegendList props such as `onEndReachedThreshold`, `estimatedItemSize`, `getFixedItemSize`, and `contentContainerStyle` pass through. For a runnable example with local pages, see [`HomeScreen`](./example/components/home-screen/index.tsx).

## Dialogs

```tsx
await handler.current?.dialog.open(
  [
    {
      id: "dialog-note",
      type: "note",
      props: { body: "Inside a native dialog" },
    },
  ],
  { detents: [0.6, 1] },
);
await handler.current?.dialog.resize(1);
await handler.current?.dialog.close();
```

`Layout` automatically owns its TrueSheet host. Dialogs inherit its renderer and accept the same typed item union. An optional `render` override can be supplied in dialog options. There is no separate public Sheet component to mount; headings and action buttons are widgets inside the dialog’s list too.

## Scrolling, focus, and validation

```tsx
await handler.current?.scroll("notes"); // safe top
await handler.current?.scroll("notes", "center");
await handler.current?.scroll("notes", "bottom");
await handler.current?.scroll("notes", 100); // 100 points below safe top
await handler.current?.focus("email");
await handler.current?.reveal("email", {
  target: errorRef,
  position: "center",
});
handler.current?.assureFocusedInputVisible(); // after validation layout changes
```

Register an input from inside its widget using `useWidgetTarget(id, inputRef)`, or put `target: inputRef` on its data item. `focus` and `reveal` accept a target override. `reveal` scrolls without opening the keyboard. Nested targets are measured in native window coordinates after materializing the widget; child `onLayout.y` is not assumed to be a list coordinate. Missing IDs or unmounted targets reject the promise.

`scrollToIndex`, `scrollToOffset`, `scrollToEnd`, `getScrollableNode`, and `getNativeScrollRef` are also exposed. React Navigation consumers can use `navigate(name, params)` and `goBack()`; `useLayoutRoute()` exposes current route parameters. The example uses a native stack with one Layout per route.

## Edge-to-edge and keyboard behavior

| Mode                         | Top                                                            | Bottom                         |
| ---------------------------- | -------------------------------------------------------------- | ------------------------------ |
| `Mode.Scroll` (default)      | Initial safe spacer; content can scroll behind the system area | Trailing live safe-area spacer |
| `Mode.Offset`                | Fixed safe-area viewport offset                                | Trailing live safe-area spacer |
| `Mode.Scroll \| Mode.Offset` | Offset wins                                                    | Trailing live safe-area spacer |
| `Mode.None`                  | No protection                                                  | No protection                  |

Backgrounds extend to the screen edge. Insets are added independently of content padding. Android uses its live reported bottom inset across button navigation, gesture navigation, and immersive mode. `Mode.None` disables **all** safe-area protection, including at the bottom. Keyboard handling is independent.

On regular screens, Keyboard Controller animates the viewport with the native keyboard. Let `C` be measured content height, `H` available container height, and `K` keyboard overlap with that container. When `C + K <= H`, Layout contracts to `H - K`. Otherwise it keeps its height and the keyboard-aware list scrolls focused inputs into view. Buttons are ordinary widgets; there is no special CTA or fixed-footer concept. Native dialogs delegate keyboard and inset adjustment to TrueSheet.

## Rendering and performance

Rows are memoized. A stable renderer and unchanged item references allow existing rows to skip work when another page is appended. The native `renderItem` adapter stays stable even when your renderer changes; a renderer context scoped to each list updates mounted rows without invalidating that adapter. IDs feed LegendList’s `keyExtractor`, and `type` supplies its default `getItemType`.

Keep unchanged items when updating the data array:

```tsx
setWidgets((current) => [...current, ...nextPage]);
setWidgets((current) =>
  current.map((item) => (item.id === changed.id ? changed : item)),
);
```

Use a module-level renderer or `useCallback` with its real dependencies. `useEffectEvent` cannot be used here because this callback runs during rendering; Effect Events belong to Effects. Inline `render={item => ...}` works, but creates a new renderer reference when the parent renders. Changing that function intentionally updates rendered rows; Widgeton does not ignore callbacks or deep-compare arbitrary props. New JSX elements from the renderer are normal React behavior, and do not by themselves remount a component with the same type and key.

LegendList virtualizes the dataset. Recycling remains opt-in with `recycleItems`, because reused views can carry local component state across items; use LegendList’s recycling hooks when enabling it for stateful widgets. Known fixed-height widgets can use LegendList’s `getFixedItemSize`. See [LegendList performance guidance](https://legendapp.com/open-source/list/v3/performance/).

## Example and development

```sh
pnpm install
pnpm demo:ios
# or pnpm demo:android
pnpm demo             # Metro for an existing development build
pnpm checks
pnpm demo:export     # validate iOS and Android bundles
```

[`example/`](example/) sits alongside `src/` and contains persisted task CRUD, a native router, paginated data widgets, inherited dialog rendering, imperative validation focus, and pastel widget boundaries. Its short-content toggle demonstrates conditional keyboard resizing. TrueSheet requires a native development build rather than Expo Go.

Within `src/` and `example/`, code files are named `index`, `utils`, or `types`, with one component per file and type declarations in `types.ts`.

The package publishes TypeScript source for Metro. One root `tsconfig.json` uses TypeScript **7.0.2**, with no `dist` build step.

MIT.
