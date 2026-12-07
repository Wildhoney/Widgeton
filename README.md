# Widgeton

A React 19 native starting point: one virtualized list of typed widgets, animated keyboard handling, native dialogs, and scoped imperative controls.

All content on a surface belongs to one infinite LegendList. Titles, forms, action buttons, and paginated records are data items in the same array. A native dialog follows the same rule with its own list.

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

`Widgets<Type, Props>` describes an item, while `Layout<T>` preserves your full item union through list callbacks, the renderer, and the handler. Each item has a unique string or numeric `id`, a `type`, `props`, and optional `target` and `onEndReached` fields. Rendering belongs to the Layout’s `render(item)` function.

`Layout` is a normal generic function component targeting React 19. Pass a ref through `handler`; `useImperativeHandle` exposes its controls.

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

## Infinite scrolling

```tsx
type FeedWidgets =
  | Widgets<"note", { body: string }>
  | Widgets<"pagination", { loading: boolean }>;

const pagination: FeedWidgets = {
  id: "pagination",
  type: "pagination",
  props: { loading },
  onEndReached: hasMore
    ? async ({ signal, distanceFromEnd }) => {
        const page = await loadNextPage({ signal, distanceFromEnd });
        if (!signal.aborted) appendRows(page);
      }
    : undefined,
};
```

LegendList’s end event invokes the last widget with an `onEndReached` handler, even when other widgets follow it. Concurrent requests for that widget are suppressed. Unmounting or removing its loader aborts the signal. Remove the handler when no pages remain. Handle failures with `onLoadError(error, widgetId)` and render a retry state. Standard LegendList props such as `onEndReachedThreshold`, `estimatedItemSize`, `getFixedItemSize`, and `contentContainerStyle` pass through.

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

Use `useLayout<AppWidgets>()` inside a widget to access its surface’s controls. Inside a dialog, scrolling and focusing affect that dialog, while the `dialog` namespace is shared with its owning Layout. Each native screen may mount its own Layout and handler. The hook’s generic is explicit because React context cannot infer a parent JSX component’s type parameter.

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

## Native setup

Install `widgeton` and its native peers: React 19, React Native, `@lodev09/react-native-true-sheet`, `react-native-keyboard-controller`, `react-native-reanimated`, `react-native-safe-area-context`, and `react-native-screens`. Follow their native installation instructions, including Worklets/Babel configuration for your Reanimated version, then rebuild the app. Mount `LayoutProvider` around your navigator; Layout has a fallback provider for standalone use.

The package publishes TypeScript source for Metro. One root `tsconfig.json` uses TypeScript **7.0.2**, with no `dist` build step.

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

MIT.
