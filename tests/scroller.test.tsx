import { act, fireEvent, render, screen } from "@testing-library/react-native";
import {
  KeyboardAwareScrollView,
  KeyboardController,
  useFocusedInputHandler,
  useKeyboardHandler,
  useReanimatedFocusedInput,
} from "react-native-keyboard-controller";
import { useAnimatedReaction } from "react-native-reanimated";
import { Text } from "react-native";
import { KeyboardScroller } from "../src/components/scroller";
import { InsetEdge } from "../src/components/edge";
import { ScrollSettings } from "../src/utils";

test("a touch refreshes retained input geometry before reopening the keyboard without interfering with visible-keyboard scrolling", async () => {
  const visible = jest.spyOn(KeyboardController, "isVisible");
  const update = jest.mocked(useReanimatedFocusedInput().update);
  const touched = jest.fn();
  try {
    await render(
      <KeyboardScroller testID="retained-focus" onTouchStart={touched} />,
    );
    update.mockClear();
    visible.mockReturnValue(false);
    await fireEvent(screen.getByTestId("retained-focus"), "touchStart", {});
    expect(update).toHaveBeenCalledTimes(1);
    visible.mockReturnValue(true);
    await fireEvent(screen.getByTestId("retained-focus"), "touchStart", {});
    expect(update).toHaveBeenCalledTimes(1);
    expect(touched).toHaveBeenCalledTimes(2);
  } finally {
    visible.mockRestore();
  }
});

test("the requested keyboard gap starts below the full input rather than its caret", async () => {
  const { input } = useReanimatedFocusedInput();
  const original = input.value;
  input.value = { ...original!, layout: { ...original!.layout, height: 44 } };
  try {
    await render(
      <ScrollSettings.Provider
        value={{
          enabled: true,
          bottomOffset: 16,
          extraKeyboardSpace: 0,
          scrollRef: undefined,
        }}
      >
        <KeyboardScroller />
      </ScrollSettings.Provider>,
    );
    const selection = jest.mocked(useFocusedInputHandler).mock.calls.at(-1)![0];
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
    expect(
      jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)?.[0].bottomOffset,
    ).toBe(32);
    input.value = { ...input.value!, target: -1 };
    await act(() => react(prepare(), 16));
    expect(
      jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)?.[0].bottomOffset,
    ).toBe(16);
  } finally {
    input.value = original;
  }
});

test("the keyboard scroller preserves footer content and manual scroll gestures", async () => {
  const measured = jest.fn();
  const dragged = jest.fn();
  const footer = (
    <InsetEdge
      edge="bottom"
      inset={34}
      slot={<Text>Register</Text>}
      onHeight={measured}
    />
  );
  await render(
    <ScrollSettings.Provider
      value={{
        enabled: true,
        bottomOffset: 16,
        extraKeyboardSpace: -34,
        scrollRef: undefined,
      }}
    >
      <KeyboardScroller testID="footer-scroll" onScrollBeginDrag={dragged}>
        {footer}
      </KeyboardScroller>
    </ScrollSettings.Provider>,
  );
  const props = jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)![0];
  expect(props.children).toBe(footer);
  expect(props.enabled).toBe(true);
  expect(props.mode).toBe("layout");
  expect(props.extraKeyboardSpace).toBe(-34);
  expect(screen.getByText("Register")).toBeOnTheScreen();
  await fireEvent(
    screen.getByTestId("widgeton-safe-bottom").parent!,
    "layout",
    {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 106 } },
    },
  );
  expect(measured).toHaveBeenLastCalledWith(106);
  const event = { nativeEvent: { contentOffset: { x: 0, y: 220 } } };
  await fireEvent(
    screen.getByTestId("footer-scroll"),
    "scrollBeginDrag",
    event,
  );
  expect(dragged).toHaveBeenCalledWith(event);
});

test("keyboard opening rechecks native focus geometry without overriding focus switches or manual scrolling", async () => {
  await render(<KeyboardScroller />);
  const assure = jest.fn();
  const props = jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)![0];
  const ref = props.ref;
  if (typeof ref !== "function") throw new Error("Expected callback ref");
  const cleanup = ref({ assureFocusedInputVisible: assure } as never);
  const handler = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
  const event = { height: 335, progress: 1, duration: 250, target: 1 };
  await act(() => handler.onStart?.(event));
  expect(assure).not.toHaveBeenCalled();
  await act(() => handler.onEnd?.(event));
  expect(assure).toHaveBeenCalledTimes(1);
  await act(() => handler.onStart?.({ ...event, target: 2, duration: 0 }));
  await act(() => handler.onEnd?.({ ...event, target: 2, duration: 0 }));
  expect(assure).toHaveBeenCalledTimes(1);
  await act(() => handler.onStart?.({ ...event, height: 0 }));
  await act(() => handler.onEnd?.({ ...event, height: 0 }));
  expect(assure).toHaveBeenCalledTimes(1);
  await act(() => handler.onStart?.(event));
  await act(() => handler.onEnd?.(event));
  expect(assure).toHaveBeenCalledTimes(2);
  if (typeof cleanup === "function") cleanup();
});
