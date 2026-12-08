import { observedList } from "./legend-list";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { createRef } from "react";
import { StyleSheet, Text } from "react-native";
import { TrueSheet } from "@lodev09/react-native-true-sheet/mock";
import {
  Surface,
  Dialog,
  type Handlers,
  type ThresholdInfo,
  type Widget,
} from "../src";

type TextWidget = Widget<"text", { text: string }>;
const renderText = (item: TextWidget) => <Text>{item.props.text}</Text>;
const listProps = {
  estimatedListSize: { width: 400, height: 600 },
  estimatedItemSize: 100,
  showImmediately: true,
};

test("Surface accepts a list-level threshold callback even without widget data", async () => {
  const widgets: TextWidget[] = [];
  const error = new Error("Offline");
  const load = jest.fn().mockRejectedValue(error);
  const onError = jest.fn();
  await render(
    <Surface<TextWidget>
      widgets={widgets}
      render={renderText}
      threshold={0}
      onThreshold={load}
      onLoadError={onError}
      {...listProps}
    />,
  );
  expect(observedList(widgets).props.onEndReachedThreshold).toBe(0);
  await act(async () => {
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 20 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  expect(load.mock.calls[0]?.[0].distanceFromEnd).toBe(20);
  expect(load.mock.calls[0]?.[0].signal).toBeInstanceOf(AbortSignal);
  expect(onError).toHaveBeenCalledWith(error, undefined);
});

enum Id {
  Contact,
  People,
}

test("Dialog props update content and pagination without reopening or rerendering unchanged widgets", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  let signal: AbortSignal | undefined;
  let release: (() => void) | undefined;
  const load = jest.fn((info: ThresholdInfo) => {
    signal = info.signal;
    return new Promise<void>((resolve) => {
      release = resolve;
    });
  });
  const first: TextWidget = {
    id: "first",
    type: "text",
    props: { text: "First" },
  };
  const initial: TextWidget[] = [
    first,
    { id: "more", type: "text", props: { text: "Loading" }, onThreshold: load },
  ];
  const next: TextWidget[] = [
    first,
    { id: "second", type: "text", props: { text: "Second" } },
  ];
  const renderer = jest.fn(renderText);
  const style = { backgroundColor: "#fff", padding: 16 };
  const content = (widgets: TextWidget[]) => (
    <Surface handler={handler} widgets={[]} render={renderText} {...listProps}>
      <Dialog
        id={Id.Contact}
        handler={handler}
        widgets={widgets}
        render={renderer}
        style={style}
        offset={16}
        threshold={0.25}
        testID="drawer-list"
        {...listProps}
      />
    </Surface>
  );
  const { rerender, unmount } = await render(content(initial));
  expect(renderer).not.toHaveBeenCalled();
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = handler.current?.dialog.open(Id.Contact);
  });
  await opening;
  await fireEvent(screen.getByTestId("drawer-list"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 600 } },
  });
  expect(screen.getByText("First")).toBeOnTheScreen();
  await act(async () => {
    observedList(initial).props.onEndReached?.({ distanceFromEnd: 10 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  renderer.mockClear();
  await rerender(content(next));
  expect(screen.getByText("Second")).toBeOnTheScreen();
  expect(screen.queryByText("Loading")).toBeNull();
  expect(signal?.aborted).toBe(true);
  expect(observedList(next).props.onEndReachedThreshold).toBe(0.25);
  expect(observedList(next).props.style).toBe(style);
  expect(
    renderer.mock.calls.filter(([item]) => item.id === "first"),
  ).toHaveLength(0);
  const native = Object.values(TrueSheet.instances)[0]!;
  expect(native.present).toHaveBeenCalledTimes(1);
  expect(native.props.scrollableOptions?.keyboardScrollOffset).toBe(16);
  expect(native.props.scrollableOptions?.contentInsetAdjustment).toBe("never");
  expect(native.props.backgroundColor).toBe("#fff");
  expect(StyleSheet.flatten(native.props.style)?.padding).toBeUndefined();
  const actions = handler.current!.dialog;
  await unmount();
  await expect(actions.open(Id.Contact)).rejects.toThrow("Unknown dialog id");
  release?.();
});

test("shared handler opens one registered drawer at a time and keeps the main list handle", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  const main: TextWidget[] = [
    { id: "main", type: "text", props: { text: "Main" } },
  ];
  const contact: TextWidget[] = [
    { id: "contact", type: "text", props: { text: "Contact" } },
  ];
  const people: TextWidget[] = [
    { id: "people", type: "text", props: { text: "People" } },
  ];
  function ContactDialog() {
    return (
      <Dialog
        id={Id.Contact}
        handler={handler}
        widgets={contact}
        render={renderText}
        {...listProps}
      />
    );
  }
  const load = jest.fn();
  await render(
    <Surface
      handler={handler}
      widgets={main}
      render={renderText}
      {...listProps}
    >
      <ContactDialog />
      <Dialog
        id={Id.People}
        handler={handler}
        widgets={people}
        render={renderText}
        threshold={0.5}
        onThreshold={load}
        {...listProps}
      />
    </Surface>,
  );
  const controller = handler.current;
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = handler.current?.dialog.open(Id.Contact);
  });
  await opening;
  await act(() => {
    opening = handler.current?.dialog.open(Id.People);
  });
  await opening;
  const [first, second] = Object.values(TrueSheet.instances);
  expect(first?.dismiss).toHaveBeenCalledTimes(1);
  expect(second?.present).toHaveBeenCalledTimes(1);
  expect(handler.current).toBe(controller);
  expect(observedList(people).props.onEndReachedThreshold).toBe(0.5);
  await act(async () => {
    observedList(people).props.onEndReached?.({ distanceFromEnd: 0 });
    observedList(people).props.onEndReached?.({ distanceFromEnd: 0 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  await act(() => handler.current?.dialog.close());
  expect(second?.dismiss).toHaveBeenCalledTimes(1);
  await expect(handler.current?.dialog.open("missing")).rejects.toThrow(
    "Unknown dialog id",
  );
});
