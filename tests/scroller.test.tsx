import { act, fireEvent, render, screen } from "@testing-library/react-native";
import {
  KeyboardAwareScrollView,
  useFocusedInputHandler,
  useReanimatedFocusedInput,
  useKeyboardHandler,
} from "react-native-keyboard-controller";
import * as animated from "react-native-reanimated";
import {
  useAnimatedReaction,
  useScrollViewOffset,
  type SharedValue,
} from "react-native-reanimated";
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

test("a flexible footer retains its screen position using actual scroll distance, not keyboard height", async () => {
  const footerShift = { value: 0 } as SharedValue<number>;
  const styles = jest.spyOn(animated, "useAnimatedStyle");
  const measured = jest.fn();
  try {
    await render(
      <ScrollSettings.Provider
        value={{
          enabled: true,
          bottomOffset: 16,
          extraKeyboardSpace: 0,
          scrollRef: undefined,
          footerShift,
        }}
      >
        <KeyboardScroller testID="footer-scroll">
          <InsetEdge
            edge="bottom"
            inset={0}
            slot={null}
            footerShift={footerShift}
            onHeight={measured}
          />
        </KeyboardScroller>
      </ScrollSettings.Provider>,
    );
    const scroll = jest.mocked(useScrollViewOffset).mock.results.at(-1)!
      .value as SharedValue<number>;
    const keyboard = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
    const [prepare, react] = jest
      .mocked(useAnimatedReaction)
      .mock.calls.at(-2)!;
    const style = styles.mock.calls.at(-1)![0];
    scroll.value = 100;
    keyboard.onStart?.({ height: 335, progress: 1, duration: 250, target: 0 });
    for (const offset of [100, 125, 160, 220]) {
      scroll.value = offset;
      await act(() => react(prepare(), null));
      const translate = style().transform?.[0] as { translateY: number };
      expect(700 - (offset - 100) + translate.translateY).toBe(700);
    }
    await fireEvent(
      screen.getByTestId("widgeton-safe-bottom").parent!,
      "layout",
      {
        nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 72 } },
      },
    );
    expect(measured).toHaveBeenLastCalledWith(72);
    await fireEvent(screen.getByTestId("footer-scroll"), "scrollBeginDrag", {
      nativeEvent: { contentOffset: { x: 0, y: 220 } },
    });
    scroll.value = 250;
    await act(() => react(prepare(), null));
    expect(footerShift.value).toBe(120);
    keyboard.onEnd?.({ height: 0, progress: 0, duration: 250, target: 0 });
    expect(footerShift.value).toBe(0);
  } finally {
    styles.mockRestore();
  }
});
