import { act, fireEvent, render, screen } from "@testing-library/react-native";
import {
  KeyboardAwareScrollView,
  useFocusedInputHandler,
  useReanimatedFocusedInput,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import { useAnimatedReaction } from "react-native-reanimated";
import { KeyboardScroller } from "../src/components/scroller";
import { InsetEdge } from "../src/components/inset-edge";
import { ScrollSettings } from "../src/utils";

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

test("keyboard space grows before a flexible footer without inflating its intrinsic measurement", async () => {
  const keyboard = useReanimatedKeyboardAnimation();
  keyboard.height.value = -335;
  const measured = jest.fn();
  try {
    const { rerender } = await render(
      <InsetEdge
        edge="bottom"
        inset={0}
        slot={null}
        keyboardSpace
        onHeight={measured}
      />,
    );
    expect(
      screen.getByTestId("widgeton-keyboard-space").props.style.height,
    ).toBe(335);
    await fireEvent(
      screen.getByTestId("widgeton-safe-bottom").parent!,
      "layout",
      {
        nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 72 } },
      },
    );
    expect(measured).toHaveBeenLastCalledWith(72);
    await rerender(
      <InsetEdge edge="bottom" inset={0} slot={null} onHeight={measured} />,
    );
    expect(screen.queryByTestId("widgeton-keyboard-space")).toBeNull();
  } finally {
    keyboard.height.value = 0;
  }
});
