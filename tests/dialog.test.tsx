import type { ThresholdInfo } from "../src/types";
import { observedList, observedListRef } from "./legend-list";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { createRef } from "react";
import { Platform, StyleSheet, Text } from "react-native";
import * as native from "react-native";
import {
  KeyboardEvents,
  useFocusedInputHandler,
  useKeyboardHandler,
  useReanimatedFocusedInput,
} from "react-native-keyboard-controller";
import * as animated from "react-native-reanimated";
import { useAnimatedReaction } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  TrueSheet,
  type DetentChangeEvent,
  type WillDismissEvent,
} from "@lodev09/react-native-true-sheet/mock";
import {
  Surface,
  Dialog,
  Mode,
  useSurface,
  type Handlers,
  type Widget,
} from "../src";

type TextWidget = Widget<"text", { text: string }>;
const renderText = (item: TextWidget) => <Text>{item.props.text}</Text>;
const listProps = {
  estimatedListSize: { width: 400, height: 600 },
  estimatedItemSize: 100,
  showImmediately: true,
};

test("a visible drawer remains controllable after its parent handler is replaced", async () => {
  const first = createRef<Handlers<TextWidget>>();
  const second = createRef<Handlers<TextWidget>>();
  const content = (handler: typeof first) => (
    <Surface handler={handler} widgets={[]} render={renderText} {...listProps}>
      <Dialog
        id="profile"
        handler={handler}
        widgets={[]}
        render={renderText}
        {...listProps}
      />
    </Surface>
  );
  const view = await render(content(first));
  let opening: Promise<void> | undefined;
  await act(() => {
    opening = first.current?.dialog.open("profile");
  });
  await opening;
  const sheet = Object.values(TrueSheet.instances)[0]!;
  await act(() =>
    sheet.props.onWillPresent?.({
      nativeEvent: { index: 0, position: 0, detent: 0.6 },
    } as DetentChangeEvent),
  );
  await view.rerender(content(second));
  expect(sheet.present).toHaveBeenCalledTimes(1);
  await act(() => second.current?.dialog.close());
  expect(sheet.dismiss).toHaveBeenCalledTimes(1);
});

test.each([
  [0, 0],
  [0, 1],
  [1, 1],
  [1, 0],
])(
  "dialog at detent %i restores it after keyboard scrolling selects detent %i",
  async (resting, scrolled) => {
    const handler = createRef<Handlers<TextWidget>>();
    const onWillPresent = jest.fn();
    const onDetentChange = jest.fn();
    const onWillDismiss = jest.fn();
    const subscriptions = jest.mocked(KeyboardEvents.addListener);
    const first = subscriptions.mock.calls.length;
    const { unmount } = await render(
      <Surface
        handler={handler}
        widgets={[]}
        render={renderText}
        {...listProps}
      >
        <Dialog
          id="contact"
          widgets={[]}
          render={renderText}
          sheet={{ onWillPresent, onDetentChange, onWillDismiss }}
        />
      </Surface>,
    );
    const listeners = subscriptions.mock.calls.slice(first);
    const emit = (name: "keyboardWillShow" | "keyboardDidHide") => {
      for (const [event, listener] of listeners)
        if (event === name)
          listener({
            height: name === "keyboardWillShow" ? 335 : 0,
            duration: 250,
            timestamp: 0,
            target: 1,
            type: "default",
            appearance: "light",
          });
    };
    const event = (index: number) =>
      ({
        nativeEvent: { index, position: 0, detent: index ? 1 : 0.6 },
      }) as DetentChangeEvent;
    const sheet = Object.values(TrueSheet.instances)[0]!;
    let opening: Promise<void> | undefined;
    await act(() => {
      opening = handler.current!.dialog.open("contact");
    });
    await opening;
    await act(() => {
      sheet.props.onWillPresent?.(event(0));
      sheet.props.onDetentChange?.(event(resting));
      emit("keyboardWillShow");
      sheet.props.onDetentChange?.(event(scrolled));
      // Switching inputs or keyboard types must not replace the saved height.
      emit("keyboardWillShow");
      emit("keyboardDidHide");
    });
    expect(sheet.resize).toHaveBeenLastCalledWith(resting);
    expect(onWillPresent).toHaveBeenCalledWith(event(0));
    expect(onDetentChange).toHaveBeenLastCalledWith(event(scrolled));
    sheet.resize.mockClear();
    await act(() => emit("keyboardDidHide"));
    expect(sheet.resize).not.toHaveBeenCalled();
    await act(() => {
      emit("keyboardWillShow");
      sheet.props.onWillDismiss?.({ nativeEvent: null } as WillDismissEvent);
      emit("keyboardDidHide");
    });
    expect(onWillDismiss).toHaveBeenCalledTimes(1);
    expect(sheet.resize).not.toHaveBeenCalled();
    await unmount();
    for (const subscription of subscriptions.mock.results.slice(first))
      expect(subscription.value.remove).toHaveBeenCalledTimes(1);
  },
);

test.each([
  ["ios", 100, 465, 1],
  ["android", 100, 465, 1],
  ["ios", 426, 800, 0],
  ["android", 426, 800, 0],
  ["ios", 700, 800, 0],
  ["android", 700, 800, 0],
] as const)(
  "%s dialog content height %i removes flexible filler when it overflows the keyboard and restores it on close",
  async (platform, height, expected, grow) => {
    const handler = createRef<Handlers<TextWidget>>();
    const styles = jest.spyOn(animated, "useAnimatedStyle");
    const os = jest.replaceProperty(Platform, "OS", platform);
    const insets = jest.mocked(useSafeAreaInsets);
    const originalInsets = insets.getMockImplementation()!;
    insets.mockReturnValue({ top: 54, bottom: 0, left: 0, right: 0 });
    const dimensions = jest
      .spyOn(
        jest.requireActual<typeof native>("react-native"),
        "useWindowDimensions",
      )
      .mockReturnValue({ width: 400, height: 854, scale: 1, fontScale: 1 });
    const widgets: TextWidget[] = [
      { id: "input", type: "text", props: { text: "Dialog input" } },
    ];
    try {
      await render(
        <Surface
          handler={handler}
          widgets={[]}
          render={renderText}
          {...listProps}
        >
          <Dialog
            id="contact"
            handler={handler}
            widgets={widgets}
            render={renderText}
            mode={Mode.Edge}
            ListFooterComponent={<Text>Send</Text>}
            contentContainerStyle={{ flexGrow: 1 }}
            ListFooterComponentStyle={{
              flexGrow: 1,
              justifyContent: "flex-end",
            }}
            {...listProps}
          />
        </Surface>,
      );
      let opening: Promise<void> | undefined;
      await act(() => {
        opening = handler.current?.dialog.open("contact");
      });
      await opening;
      await fireEvent(screen.getByText("Dialog input").parent!, "layout", {
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height } },
      });
      await fireEvent(
        screen.getAllByTestId("widgeton-safe-bottom").at(-1)!.parent!,
        "layout",
        {
          nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 72 } },
        },
      );
      const viewports = screen.getAllByTestId("widgeton-keyboard-viewport");
      expect(viewports).toHaveLength(2);
      await fireEvent(viewports.at(-1)!.parent!, "layout", {
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } },
      });
      const keyboard = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
      await act(() =>
        keyboard.onStart?.({
          height: 335,
          progress: 1,
          duration: 250,
          target: 1,
        }),
      );
      await act(() =>
        keyboard.onMove?.({
          height: 335,
          progress: 1,
          duration: 250,
          target: 1,
        }),
      );
      expect(styles.mock.calls.at(-1)![0]().height).toBe(expected);
      expect(
        StyleSheet.flatten(observedList(widgets).props.contentContainerStyle)
          ?.flexGrow,
      ).toBe(grow);
      expect(
        StyleSheet.flatten(observedList(widgets).props.ListFooterComponentStyle)
          ?.flexGrow,
      ).toBe(grow);
      expect(observedList(widgets).props.renderScrollComponent).toBeUndefined();
      await act(() =>
        keyboard.onStart?.({
          height: 0,
          progress: 0,
          duration: 250,
          target: 1,
        }),
      );
      // Restore footer spacing during the native closing animation, not after it.
      expect(
        StyleSheet.flatten(observedList(widgets).props.ListFooterComponentStyle)
          ?.flexGrow,
      ).toBe(1);
      await act(() =>
        keyboard.onMove?.({
          height: 167,
          progress: 0.5,
          duration: 250,
          target: 1,
        }),
      );
      // Long content retains its scroll viewport while native keyboard insets close.
      if (grow === 0) expect(styles.mock.calls.at(-1)![0]().height).toBe(800);
      await act(() =>
        keyboard.onEnd?.({ height: 0, progress: 0, duration: 250, target: 1 }),
      );
      expect(styles.mock.calls.at(-1)![0]().height).toBe(800);
      expect(
        StyleSheet.flatten(observedList(widgets).props.contentContainerStyle)
          ?.flexGrow,
      ).toBe(1);
      expect(
        StyleSheet.flatten(observedList(widgets).props.ListFooterComponentStyle)
          ?.flexGrow,
      ).toBe(1);
    } finally {
      styles.mockRestore();
      dimensions.mockRestore();
      insets.mockImplementation(originalInsets);
      os.restore();
    }
  },
);

test("an open dialog updates safe-area protection and scroll alignment without replacing its list or the main handler", async () => {
  const handler = createRef<Handlers<TextWidget>>();
  const insets = jest.mocked(useSafeAreaInsets);
  const originalInsets = insets.getMockImplementation()!;
  let dialog: Handlers<TextWidget> | undefined;
  function Probe() {
    dialog = useSurface<TextWidget>();
    return <Text>Dialog input</Text>;
  }
  const widgets: TextWidget[] = [
    { id: "input", type: "text", props: { text: "Dialog input" } },
  ];
  const content = (mode: Mode) => (
    <Surface handler={handler} widgets={[]} render={renderText} {...listProps}>
      <Dialog
        id="contact"
        handler={handler}
        widgets={widgets}
        render={() => <Probe />}
        mode={mode}
        {...listProps}
      />
    </Surface>
  );
  insets.mockReturnValue({ top: 54, bottom: 34, left: 0, right: 0 });
  try {
    const view = await render(content(Mode.Underlay));
    let opening: Promise<void> | undefined;
    await act(() => {
      opening = handler.current?.dialog.open("contact");
    });
    await opening;
    const controller = handler.current;
    const list = observedListRef(widgets);
    const scroll = jest.spyOn(list, "scrollToKey").mockResolvedValue();
    const sheet = Object.values(TrueSheet.instances)[0]!;
    for (const [mode, bottom] of [
      [Mode.Underlay, 34],
      [Mode.Contained, 16],
      [Mode.Edge, 48],
      [Mode.Underlay, 0],
    ] as const) {
      insets.mockReturnValue({ top: 54, bottom, left: 0, right: 0 });
      await view.rerender(content(mode));
      const protectedBottom = 0;
      expect(sheet.props.insetAdjustment).toBe(
        mode === Mode.Edge ? "never" : "automatic",
      );
      expect(sheet.props.scrollableOptions?.contentInsetAdjustment).toBe(
        mode === Mode.Edge ? "never" : "safe-area",
      );
      expect(
        screen.getAllByTestId("widgeton-safe-top").at(-1)?.props.style.height,
      ).toBe(0);
      expect(
        screen.getAllByTestId("widgeton-safe-bottom").at(-1)?.props.style
          .height,
      ).toBe(protectedBottom);
      expect(observedList(widgets).props.renderScrollComponent).toBeUndefined();
      expect(observedListRef(widgets)).toBe(list);
      expect(handler.current).toBe(controller);
      for (const [position, viewPosition, viewOffset] of [
        ["top", 0, 0],
        ["center", 0.5, -protectedBottom / 2],
        ["bottom", 1, -protectedBottom],
        [100, 0, 100],
      ] as const) {
        await dialog?.scroll("input", position);
        expect(scroll).toHaveBeenLastCalledWith({
          key: "string:input",
          viewPosition,
          viewOffset: viewOffset || 0,
          animated: true,
        });
      }
    }
    expect(sheet.present).toHaveBeenCalledTimes(1);
  } finally {
    insets.mockImplementation(originalInsets);
  }
});

test.each([
  ["ios", 32],
  ["android", 42],
] as const)(
  "%s dialogs keep the full input above the keyboard and clear stale caret spacing",
  async (platform, expected) => {
    const os = jest.replaceProperty(Platform, "OS", platform);
    const { input } = useReanimatedFocusedInput();
    const original = input.value;
    input.value = { ...original!, layout: { ...original!.layout, height: 44 } };
    try {
      await render(
        <Surface widgets={[]} render={renderText} {...listProps}>
          <Dialog id="contact" widgets={[]} render={renderText} offset={16} />
        </Surface>,
      );
      const selection = jest
        .mocked(useFocusedInputHandler)
        .mock.calls.at(-1)![0];
      selection.onSelectionChange?.({
        target: original!.target,
        selection: {
          start: { x: 0, y: 8, position: 0 },
          end: { x: 0, y: 28, position: 0 },
        },
      });
      const [prepare, react] = jest
        .mocked(useAnimatedReaction)
        .mock.calls.at(-1)!;
      await act(() => react(prepare(), null));
      const sheet = Object.values(TrueSheet.instances)[0]!;
      expect(sheet.props.scrollableOptions?.keyboardScrollOffset).toBe(
        expected,
      );
      input.value = { ...input.value!, target: original!.target + 1 };
      await act(() => react(prepare(), expected - 16));
      expect(sheet.props.scrollableOptions?.keyboardScrollOffset).toBe(16);
    } finally {
      input.value = original;
      os.restore();
    }
  },
);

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
  expect(native.props.scrollableOptions?.contentInsetAdjustment).toBe(
    "safe-area",
  );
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
