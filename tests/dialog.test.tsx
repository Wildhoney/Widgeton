import { observedList } from "./legend-list";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { createRef } from "react";
import { StyleSheet, Text } from "react-native";
import { TrueSheet } from "@lodev09/react-native-true-sheet/mock";
import {
  Layout,
  type Handlers,
  type ThresholdInfo,
  type Widgets,
} from "../src";

type TextWidget = Widgets<"text", { text: string }>;
const renderText = (item: TextWidget) => <Text>{item.props.text}</Text>;
const listProps = {
  estimatedListSize: { width: 400, height: 600 },
  estimatedItemSize: 100,
  showImmediately: true,
};

test("Layout accepts a list-level threshold callback even without widget data", async () => {
  const widgets: TextWidget[] = [];
  const error = new Error("Offline");
  const load = jest.fn().mockRejectedValue(error);
  const onError = jest.fn();
  await render(
    <Layout<TextWidget>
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

test("opening a different dialog cancels the previous dialog's pagination", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  let signal: AbortSignal | undefined;
  let release: (() => void) | undefined;
  const load = jest.fn((info: ThresholdInfo) => {
    signal = info.signal;
    return new Promise<void>((resolve) => {
      release = resolve;
    });
  });
  const first: TextWidget[] = [
    { id: "first", type: "text", props: { text: "First" } },
  ];
  const second: TextWidget[] = [
    { id: "second", type: "text", props: { text: "Second" } },
  ];
  await render(
    <Layout<TextWidget>
      handler={handler}
      widgets={[]}
      render={renderText}
      {...listProps}
    />,
  );
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = handler.current?.dialog.open(first, {
      onThreshold: load,
      listProps,
    });
  });
  await opening;
  await act(async () => {
    observedList(first).props.onEndReached?.({ distanceFromEnd: 0 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  await act(() => {
    opening = handler.current?.dialog.open(second, {
      onThreshold: load,
      listProps,
    });
  });
  await opening;
  expect(signal?.aborted).toBe(true);
  release?.();
});

test("dialog.open accepts flat list styles, thresholds and an overriding callback", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  const mainLoad = jest.fn();
  const widgetLoad = jest.fn();
  let release: (() => void) | undefined;
  const dialogLoad = jest.fn(
    () =>
      new Promise<void>((resolve) => {
        release = resolve;
      }),
  );
  const main: TextWidget[] = [
    { id: "main", type: "text", props: { text: "Main" } },
  ];
  const widgets: TextWidget[] = [
    {
      id: "dialog",
      type: "text",
      props: { text: "Dialog" },
      onThreshold: widgetLoad,
    },
  ];
  const style = { backgroundColor: "#E3EAF6", paddingHorizontal: 12 };
  await render(
    <Layout
      handler={handler}
      widgets={main}
      render={renderText}
      onThreshold={mainLoad}
      threshold={0.75}
      {...listProps}
    />,
  );
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = handler.current?.dialog.open(widgets, {
      style,
      threshold: 0,
      onThreshold: dialogLoad,
      listProps,
    });
  });
  await opening;
  const native = Object.values(TrueSheet.instances)[0];
  expect(native?.props.backgroundColor).toBe(style.backgroundColor);
  expect(
    StyleSheet.flatten(native?.props.style)?.paddingHorizontal,
  ).toBeUndefined();
  expect(observedList(widgets).props.style).toBe(style);
  expect(observedList(widgets).props.onEndReachedThreshold).toBe(0);
  await act(async () => {
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 0 });
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 0 });
  });
  expect(dialogLoad).toHaveBeenCalledTimes(1);
  expect(widgetLoad).not.toHaveBeenCalled();
  expect(mainLoad).not.toHaveBeenCalled();
  await act(async () => {
    release?.();
  });
});

test("dialog.update commits new widgets, preserves settings and cancels a removed loader without reopening", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  let requestSignal: AbortSignal | undefined;
  let release: (() => void) | undefined;
  const load = jest.fn((info: ThresholdInfo) => {
    requestSignal = info.signal;
    return new Promise<void>((resolve) => {
      release = resolve;
    });
  });
  const first: TextWidget = {
    id: "first",
    type: "text",
    props: { text: "First" },
  };
  const widgets: TextWidget[] = [
    first,
    { id: "more", type: "text", props: { text: "Loading" }, onThreshold: load },
  ];
  const style = { backgroundColor: "#F4E5E8", padding: 16 };
  const renderer = jest.fn(renderText);
  const { unmount } = await render(
    <Layout<TextWidget>
      handler={handler}
      widgets={[]}
      render={renderText}
      {...listProps}
    />,
  );
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = handler.current?.dialog.open(widgets, {
      style,
      threshold: 0.25,
      render: renderer,
      listProps: { ...listProps, testID: "updated-dialog" },
    });
  });
  await opening;
  await fireEvent(screen.getByTestId("updated-dialog"), "layout", {
    nativeEvent: { layout: { width: 400, height: 600, x: 0, y: 0 } },
  });
  expect(screen.getByText("First")).toBeOnTheScreen();
  await act(async () => {
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 10 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  renderer.mockClear();
  const next: TextWidget[] = [
    first,
    { id: "second", type: "text", props: { text: "Second" } },
  ];
  let updating: Promise<void> | undefined;
  await act(() => {
    updating = handler.current?.dialog.update(next);
  });
  await updating;
  expect(screen.getByText("Second")).toBeOnTheScreen();
  expect(screen.queryByText("Loading")).toBeNull();
  expect(requestSignal?.aborted).toBe(true);
  expect(observedList(next).props.style).toBe(style);
  expect(observedList(next).props.onEndReachedThreshold).toBe(0.25);
  expect(
    renderer.mock.calls.filter(([item]) => item.id === "first"),
  ).toHaveLength(0);
  expect(Object.values(TrueSheet.instances)[0]?.present).toHaveBeenCalledTimes(
    1,
  );
  const update = handler.current?.dialog.update;
  await unmount();
  await expect(update?.(next)).rejects.toThrow("no longer mounted");
  release?.();
});
