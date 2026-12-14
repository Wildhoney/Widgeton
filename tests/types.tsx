import { createRef, type ComponentProps } from "react";
import { Text } from "react-native";
import * as Widgeton from "../src";
import {
  Surface,
  Dialog,
  Mode,
  useSurface,
  useHandler,
  type Handlers,
  type Widget,
} from "../src";
type Items =
  Widget<"header", { title: string }> | Widget<"task", { done: boolean }>;
const widgets: Items[] = [
  { id: "heading", type: "header", props: { title: "Tasks" } },
];
const handler = createRef<Handlers<Items>>();
// @ts-expect-error Native targets belong to widget data, without a registration hook.
export const removedTargetHook = Widgeton.useWidgetTarget;
export function TypedLayout() {
  const localHandler = useHandler<Items>();
  return (
    <Surface<Items>
      handler={localHandler}
      widgets={widgets}
      mode={Mode.Underlay}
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
  const layout = useSurface<Items>();
  void layout.dialog.open(0);
  return null;
}
// @ts-expect-error Missing matching props for the discriminant.
export const invalid: Items = { id: 1, type: "task", props: { title: "No" } };
export const callback: Widget = {
  id: 2,
  type: "header",
  props: {},
  // @ts-expect-error Widget do not contain rendering callbacks.
  render: () => null,
};
// @ts-expect-error Stickiness is not part of the widget data model.
export const stuck: Widget = { id: 3, type: "header", props: {}, stuck: true };
export const props: ComponentProps<typeof Surface<Items>> = {
  handler,
  widgets,
  render: () => null,
};
export const oldRef: ComponentProps<typeof Surface<Items>> = {
  widgets,
  render: () => null,
  // @ts-expect-error The imperative handle uses the handler prop.
  ref: handler,
};
export const oldSafe: ComponentProps<typeof Surface<Items>> = {
  widgets,
  render: () => null,
  // @ts-expect-error Insets use mode rather than safe.
  safe: Mode.Underlay,
};
export const oldHeader: ComponentProps<typeof Surface<Items>> = {
  ...props,
  // @ts-expect-error Header content belongs in widgets.
  ListHeaderComponent: <Text>Tasks</Text>,
};
export const oldHeaderStyle: ComponentProps<typeof Surface<Items>> = {
  ...props,
  // @ts-expect-error Header styling belongs on its widget.
  ListHeaderComponentStyle: { paddingTop: 12 },
};

export const queryCallback: Widget = {
  id: "query",
  type: "text",
  props: {},
  onThreshold: async () => ({ items: [] }),
};

export const dialogProps: ComponentProps<typeof Dialog<Items>> = {
  id: 0,
  handler,
  widgets,
  render: () => null,
  style: { paddingHorizontal: 12 },
  threshold: 0.25,
  onThreshold: async ({ signal, distanceFromEnd }) => ({
    signal,
    distanceFromEnd,
  }),
};
export const nestedDialog: ComponentProps<typeof Dialog<Items>> = {
  ...dialogProps,
  // @ts-expect-error A Dialog cannot have children.
  children: <Text>No nesting</Text>,
};
export const oldDialogHeader: ComponentProps<typeof Dialog<Items>> = {
  ...dialogProps,
  // @ts-expect-error Dialog headers are widgets too.
  ListHeaderComponent: <Text>Tasks</Text>,
};
export const invalidDialog: ComponentProps<typeof Dialog<Items>> = {
  ...dialogProps,
  // @ts-expect-error Dialog keeps its renderer's widget union.
  widgets: [{ id: "bad", type: "unknown", props: {} }],
};
export function TypedDialog() {
  return <Dialog {...dialogProps} />;
}
