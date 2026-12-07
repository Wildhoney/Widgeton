import { createRef } from "react";
import { Text } from "react-native";
import {
  Layout,
  Mode,
  useLayout,
  useHandler,
  type Handlers,
  type LayoutProps,
  type DialogOptions,
  type Widgets,
} from "../src";
type Items =
  Widgets<"header", { title: string }> | Widgets<"task", { done: boolean }>;
const widgets: Items[] = [
  { id: "heading", type: "header", props: { title: "Tasks" } },
];
const handler = createRef<Handlers<Items>>();
export function TypedLayout() {
  const localHandler = useHandler<Items>();
  return (
    <Layout<Items>
      handler={localHandler}
      widgets={widgets}
      mode={Mode.Scroll}
      render={(item) => {
        if (item.type === "header") {
          // @ts-expect-error Header props cannot access task fields.
          void item.props.done;
          return <Text>{item.props.title}</Text>;
        }
        return <Text>{String(item.props.done)}</Text>;
      }}
    />
  );
}
export function TypedHook() {
  const layout = useLayout<Items>();
  // @ts-expect-error Dialog data must belong to the same renderer's union.
  void layout.dialog.open([{ id: "bad", type: "unknown", props: {} }]);
  return null;
}
// @ts-expect-error Missing matching props for the discriminant.
export const invalid: Items = { id: 1, type: "task", props: { title: "No" } };
export const callback: Widgets = {
  id: 2,
  type: "header",
  props: {},
  // @ts-expect-error Widgets do not contain rendering callbacks.
  render: () => null,
};
// @ts-expect-error Stickiness is not part of the widget data model.
export const stuck: Widgets = { id: 3, type: "header", props: {}, stuck: true };
export const props: LayoutProps<Items> = {
  handler,
  widgets,
  render: () => null,
};
export const oldRef: LayoutProps<Items> = {
  widgets,
  render: () => null,
  // @ts-expect-error The imperative handle uses the handler prop.
  ref: handler,
};
export const oldSafe: LayoutProps<Items> = {
  widgets,
  render: () => null,
  // @ts-expect-error Insets use mode rather than safe.
  safe: Mode.Scroll,
};

export const queryCallback: Widgets = {
  id: "query",
  type: "text",
  props: {},
  onThreshold: async () => ({ items: [] }),
};

export const dialogOptions: DialogOptions<Items> = {
  style: { paddingHorizontal: 12 },
  threshold: 0.25,
  onThreshold: async ({ signal, distanceFromEnd }) => ({
    signal,
    distanceFromEnd,
  }),
};
export function updateTypedDialog() {
  void handler.current?.dialog.update(widgets);
  void handler.current?.dialog.update([
    // @ts-expect-error Updates keep the owning renderer's widget union.
    { id: "wrong", type: "other", props: {} },
  ]);
}
