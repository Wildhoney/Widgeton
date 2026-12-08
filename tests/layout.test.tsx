import { observedList, observedListRef } from "./legend-list";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { createRef } from "react";
import { Text } from "react-native";
import { TrueSheet } from "@lodev09/react-native-true-sheet/mock";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import {
  Surface,
  Dialog,
  Mode,
  useSurface,
  type Handlers,
  type Widget,
} from "../src";
import * as viewport from "../src/components/viewport";

type TextWidget = Widget<"text", { text: string }>;
const renderText = (item: TextWidget) => <Text>{item.props.text}</Text>;
const listProps = {
  estimatedListSize: { width: 400, height: 600 },
  estimatedItemSize: 100,
  showImmediately: true,
};

test("a flexible list footer does not count its empty space as content height", async () => {
  const measured = jest.spyOn(viewport, "Viewport");
  const widgets: TextWidget[] = [
    { id: "first", type: "text", props: { text: "First" } },
    { id: "second", type: "text", props: { text: "Second" } },
  ];
  try {
    await render(
      <Surface
        widgets={widgets}
        render={renderText}
        mode={Mode.Edge}
        contentContainerStyle={{ flexGrow: 1 }}
        ListFooterComponent={<Text>Submit</Text>}
        ListFooterComponentStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
        {...listProps}
      />,
    );
    for (const label of ["First", "Second"]) {
      await fireEvent(screen.getByText(label).parent!, "layout", {
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 100 } },
      });
    }
    await fireEvent(
      screen.getAllByTestId("widgeton-safe-top")[0]!.parent!,
      "layout",
      {
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 0 } },
      },
    );
    await fireEvent(
      screen.getAllByTestId("widgeton-safe-bottom")[0]!.parent!,
      "layout",
      {
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 72 } },
      },
    );
    const list = observedList(widgets);
    await act(() => list.props.onContentSizeChange?.(400, 600));
    expect(measured.mock.calls.at(-1)?.[0].contentHeight).toBe(272);
    await fireEvent(
      screen.getByTestId("widgeton-keyboard-viewport").parent!,
      "layout",
      {
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 600 } },
      },
    );
    expect(
      jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)?.[0].enabled,
    ).toBe(false);
    expect(
      jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)?.[0].bottomOffset,
    ).toBe(0);
    // Reflowing the flexible footer during keyboard animation preserves this.
    await act(() => list.props.onContentSizeChange?.(400, 350));
    expect(measured.mock.calls.at(-1)?.[0].contentHeight).toBe(272);
  } finally {
    measured.mockRestore();
  }
});

test("handler resolves stable IDs and offsets on its own list", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  const widgets: TextWidget[] = [
    { id: "hello", type: "text", props: { text: "Hello" } },
  ];
  await render(
    <Surface<TextWidget>
      handler={handler}
      widgets={widgets}
      render={renderText}
      mode={Mode.Edge}
      {...listProps}
    />,
  );
  const list = observedListRef(widgets);
  const scroll = jest.spyOn(list, "scrollToKey").mockResolvedValue();
  await handler.current?.scroll("hello", 100);
  expect(scroll).toHaveBeenLastCalledWith({
    key: "string:hello",
    viewPosition: 0,
    viewOffset: 100,
    animated: true,
  });
  await handler.current?.scroll("hello", "center");
  expect(scroll.mock.calls.at(-1)?.[0].viewPosition).toBe(0.5);
  expect(observedList(widgets).props.getItemType?.(widgets[0]!, 0)).toBe(
    "text",
  );
  await expect(handler.current?.scroll("missing")).rejects.toThrow(
    "Unknown widget id",
  );
});

test("dialogs inherit the renderer and keep list controls independent", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  const main: TextWidget[] = [
    { id: "main", type: "text", props: { text: "Main" } },
  ];
  let dialogLayout: Handlers<TextWidget> | undefined;
  function DialogWidget() {
    dialogLayout = useSurface<TextWidget>();
    return <Text>Notes dialog</Text>;
  }
  const renderItem = (item: TextWidget) =>
    item.id === "notes" ? <DialogWidget /> : renderText(item);
  const notes: TextWidget[] = [
    { id: "notes", type: "text", props: { text: "Notes" } },
  ];
  await render(
    <Surface
      handler={handler}
      widgets={main}
      render={renderItem}
      {...listProps}
    >
      <Dialog
        id="notes"
        handler={handler}
        widgets={notes}
        render={renderItem}
        offset={24}
        testID="dialog-list"
        {...listProps}
      />
    </Surface>,
  );
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = handler.current?.dialog.open("notes");
  });
  await opening;
  await fireEvent(screen.getByTestId("dialog-list"), "layout", {
    nativeEvent: { layout: { width: 400, height: 600, x: 0, y: 0 } },
  });
  const sheet = Object.values(TrueSheet.instances)[0];
  expect(sheet?.present).toHaveBeenCalled();
  expect(sheet?.props.scrollableOptions?.keyboardScrollOffset).toBe(24);
  expect(screen.getByText("Notes dialog")).toBeOnTheScreen();
  expect(dialogLayout?.dialog).toBe(handler.current?.dialog);
  const mainScroll = jest
    .spyOn(observedListRef(main), "scrollToKey")
    .mockResolvedValue();
  const dialogScroll = jest
    .spyOn(observedListRef(notes), "scrollToKey")
    .mockResolvedValue();
  await dialogLayout?.scroll("notes");
  expect(dialogScroll).toHaveBeenCalled();
  expect(mainScroll).not.toHaveBeenCalled();
  await act(() => handler.current?.dialog.close());
  expect(sheet?.dismiss).toHaveBeenCalled();
});

test("pagination suppresses concurrent requests and aborts on unmount", async () => {
  let release: (() => void) | undefined;
  let signal: AbortSignal | undefined;
  const load = jest.fn((info: { signal: AbortSignal }) => {
    signal = info.signal;
    return new Promise<void>((resolve) => {
      release = resolve;
    });
  });
  const widgets: TextWidget[] = [
    { id: "feed", type: "text", props: { text: "Feed" }, onThreshold: load },
  ];
  const { unmount } = await render(
    <Surface widgets={widgets} render={renderText} {...listProps} />,
  );
  const end = observedList(widgets).props.onEndReached;
  await act(async () => {
    end?.({ distanceFromEnd: 0 });
    end?.({ distanceFromEnd: 0 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  await unmount();
  expect(signal?.aborted).toBe(true);
  release?.();
});

test("separate Surface handlers control independent dialog hosts", async () => {
  const first = createRef<Handlers<TextWidget>>();
  const second = createRef<Handlers<TextWidget>>();
  await render(
    <>
      <Surface<TextWidget> handler={first} widgets={[]} render={renderText}>
        <Dialog
          id="first"
          handler={first}
          widgets={[]}
          render={renderText}
          detents={[0.4, 0.8]}
        />
      </Surface>
      <Surface<TextWidget> handler={second} widgets={[]} render={renderText}>
        <Dialog id="second" handler={second} widgets={[]} render={renderText} />
      </Surface>
    </>,
  );
  const [firstSheet, secondSheet] = Object.values(TrueSheet.instances);
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = first.current?.dialog.open("first");
  });
  await opening;
  expect(firstSheet?.present).toHaveBeenCalledTimes(1);
  expect(secondSheet?.present).not.toHaveBeenCalled();
  await first.current?.dialog.resize(1);
  await second.current?.dialog.close();
  expect(firstSheet?.resize).toHaveBeenCalledWith(1);
  expect(firstSheet?.dismiss).not.toHaveBeenCalled();
  expect(secondSheet?.dismiss).not.toHaveBeenCalled();
});

test("a failed page request reports its widget ID and permits a retry", async () => {
  const error = new Error("Offline");
  const load = jest
    .fn()
    .mockRejectedValueOnce(error)
    .mockResolvedValue(undefined);
  const onError = jest.fn();
  const widgets: TextWidget[] = [
    { id: "page", type: "text", props: { text: "Page" }, onThreshold: load },
  ];
  await render(
    <Surface
      widgets={widgets}
      render={renderText}
      onLoadError={onError}
      {...listProps}
    />,
  );
  await act(async () => {
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 20 });
  });
  expect(onError).toHaveBeenCalledWith(error, "page");
  const count = load.mock.calls.length;
  await act(async () => {
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 0 });
  });
  expect(load).toHaveBeenCalledTimes(count + 1);
});

test("all scroll alignments respect the keyboard independently of Mode.Edge", async () => {
  const { useKeyboardState } = jest.requireMock(
    "react-native-keyboard-controller",
  ) as typeof import("react-native-keyboard-controller");
  const keyboard = jest.mocked(useKeyboardState);
  const previous = useKeyboardState();
  keyboard.mockReturnValue({ ...previous, isVisible: true, height: 300 });
  try {
    const handler = createRef<Handlers<TextWidget>>();
    const widgets: TextWidget[] = [
      { id: "field", type: "text", props: { text: "Field" } },
    ];
    await render(
      <Surface
        handler={handler}
        widgets={widgets}
        render={renderText}
        mode={Mode.Edge}
        {...listProps}
      />,
    );
    const list = observedListRef(widgets);
    const scroll = jest.spyOn(list, "scrollToKey").mockResolvedValue();
    const index = jest.spyOn(list, "scrollToIndex").mockResolvedValue();
    const end = jest.spyOn(list, "scrollToEnd").mockResolvedValue();
    await handler.current?.scroll("field", "bottom");
    expect(scroll.mock.calls.at(-1)?.[0].viewOffset).toBe(-300);
    await handler.current?.scroll("field", "center");
    expect(scroll.mock.calls.at(-1)?.[0].viewOffset).toBe(-150);
    await handler.current?.scrollToIndex({ index: 0, viewPosition: 0.25 });
    expect(index.mock.calls.at(-1)?.[0].viewOffset).toBe(-75);
    await handler.current?.scrollToEnd({ animated: false, viewOffset: 20 });
    expect(end).toHaveBeenLastCalledWith({ animated: false, viewOffset: -280 });
  } finally {
    keyboard.mockReturnValue(previous);
  }
});

test("Surface automatically supplies the same handlers through context without a provider wrapper", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  let context: Handlers<TextWidget> | undefined;
  function Widget() {
    context = useSurface<TextWidget>();
    return <Text>Automatic setup</Text>;
  }
  const widgets = [
    { id: "context", type: "text", props: { text: "Context" } },
  ] as const satisfies readonly TextWidget[];
  await render(
    <Surface<TextWidget>
      handler={handler}
      widgets={widgets}
      render={() => <Widget />}
      {...listProps}
    />,
  );
  expect(screen.getByText("Automatic setup")).toBeOnTheScreen();
  expect(context).toBe(handler.current);
  expect(context?.dialog.open).toBeDefined();
});

test("threshold options reach the native list and removing the callback cancels pagination", async () => {
  let signal: AbortSignal | undefined;
  let release: (() => void) | undefined;
  const load = jest.fn((info: { signal: AbortSignal }) => {
    signal = info.signal;
    return new Promise<void>((resolve) => {
      release = resolve;
    });
  });
  const item: TextWidget = {
    id: "page",
    type: "text",
    props: { text: "Page" },
    onThreshold: load,
  };
  const widgets = [item];
  const { rerender } = await render(
    <Surface
      widgets={widgets}
      render={renderText}
      threshold={0.25}
      {...listProps}
    />,
  );
  expect(observedList(widgets).props.onEndReachedThreshold).toBe(0.25);
  await act(async () => {
    observedList(widgets).props.onEndReached?.({ distanceFromEnd: 20 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  const stopped = [{ ...item, onThreshold: undefined }];
  await rerender(
    <Surface
      widgets={stopped}
      render={renderText}
      threshold={0}
      {...listProps}
    />,
  );
  expect(observedList(stopped).props.onEndReachedThreshold).toBe(0);
  expect(signal?.aborted).toBe(true);
  await act(async () => {
    observedList(stopped).props.onEndReached?.({ distanceFromEnd: 0 });
  });
  expect(load).toHaveBeenCalledTimes(1);
  release?.();
});
