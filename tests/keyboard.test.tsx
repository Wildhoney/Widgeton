import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useContext, type ReactElement } from "react";
import * as native from "react-native";
import * as animated from "react-native-reanimated";
import {
  useKeyboardHandler,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import { Viewport } from "../src/components/viewport";
import { ResizeContext } from "../src/utils";

function ResizeProbe(): ReactElement {
  const resizing = useContext(ResizeContext);
  return <native.Text testID="resizing">{String(resizing)}</native.Text>;
}

test.each([
  [470, 509, 677],
  [600, 844, 844],
])(
  "content height %i uses the final keyboard size throughout animation",
  async (content, open, moving) => {
    const dimensions = jest
      .spyOn(
        jest.requireActual<typeof native>("react-native"),
        "useWindowDimensions",
      )
      .mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 1 });
    const styles = jest.spyOn(animated, "useAnimatedStyle");
    const animation = jest.mocked(useReanimatedKeyboardAnimation)();
    animation.height.value = 0;
    try {
      await render(
        <Viewport contentHeight={content}>
          <ResizeProbe />
        </Viewport>,
      );
      await fireEvent(
        screen.getByTestId("widgeton-keyboard-viewport").parent!,
        "layout",
        { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } },
      );
      const handler = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
      const style = () => styles.mock.calls.at(-1)![0]();
      animation.height.value = -335;
      await act(() =>
        handler.onStart?.({
          height: 335,
          progress: 1,
          duration: 250,
          target: 0,
        }),
      );
      expect(screen.getByTestId("resizing").props.children).toBe(
        String(content <= 509),
      );
      expect(style().height).toBe(844);
      handler.onMove?.({
        height: 167,
        progress: 0.5,
        duration: 250,
        target: 0,
      });
      expect(style()).toMatchObject({ flex: 0, height: moving });
      handler.onMove?.({ height: 335, progress: 1, duration: 250, target: 0 });
      expect(style()).toMatchObject({ flex: 0, height: open });
      // Each animation frame follows the keyboard without reversing direction.
      const frames = [0, 20, 80, 167, 260, 335];
      const opening = frames.map((height) => {
        handler.onMove?.({
          height,
          progress: height / 335,
          duration: 250,
          target: 0,
        });
        return Number(style().height);
      });
      expect(opening).toEqual([...opening].sort((a, b) => b - a));
      handler.onStart?.({ height: 0, progress: 0, duration: 250, target: 0 });
      const closing = [...frames].reverse().map((height) => {
        handler.onMove?.({
          height,
          progress: height / 335,
          duration: 250,
          target: 0,
        });
        return Number(style().height);
      });
      expect(closing).toEqual([...closing].sort((a, b) => a - b));
      await act(() =>
        handler.onEnd?.({ height: 0, progress: 0, duration: 250, target: 0 }),
      );
      animation.height.value = 0;
      expect(style()).toMatchObject({ flex: 0, height: 844 });
    } finally {
      animation.height.value = 0;
      styles.mockRestore();
      dimensions.mockRestore();
    }
  },
);

test("switching focused inputs smooths a transient keyboard-height change without dropping the flexible footer", async () => {
  const dimensions = jest
    .spyOn(
      jest.requireActual<typeof native>("react-native"),
      "useWindowDimensions",
    )
    .mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 1 });
  const styles = jest.spyOn(animated, "useAnimatedStyle");
  const animation = jest.mocked(useReanimatedKeyboardAnimation)();
  const timing = jest.mocked(animated.withTiming);
  animation.height.value = 0;
  try {
    await render(
      <Viewport contentHeight={470}>
        <ResizeProbe />
      </Viewport>,
    );
    await fireEvent(
      screen.getByTestId("widgeton-keyboard-viewport").parent!,
      "layout",
      {
        nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } },
      },
    );
    const handler = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
    const [prepare, react] = jest
      .mocked(animated.useAnimatedReaction)
      .mock.calls.at(-1)!;
    const style = () => styles.mock.calls.at(-1)![0]();
    await act(() =>
      handler.onStart?.({ height: 335, progress: 1, duration: 250, target: 1 }),
    );
    handler.onMove?.({ height: 335, progress: 1, duration: 250, target: 1 });
    await act(() => react(prepare(), 0));
    await act(() =>
      handler.onEnd?.({ height: 335, progress: 1, duration: 250, target: 1 }),
    );
    expect(style().height).toBe(509);
    timing.mockReturnValue(335);
    await act(() =>
      handler.onStart?.({ height: 335, progress: 1, duration: 0, target: 2 }),
    );
    handler.onMove?.({ height: 292, progress: 0.87, duration: 0, target: 2 });
    await act(() => react(prepare(), 335));
    expect(style().height).toBe(509);
    expect(screen.getByTestId("resizing").props.children).toBe("true");
    handler.onMove?.({ height: 335, progress: 1, duration: 0, target: 2 });
    await act(() => react(prepare(), 292));
    const completion = timing.mock.calls.at(-1)?.[2];
    await act(() => completion?.(true));
    await act(() =>
      handler.onStart?.({ height: 0, progress: 0, duration: 250, target: 2 }),
    );
    handler.onMove?.({ height: 167, progress: 0.5, duration: 250, target: 2 });
    expect(style().height).toBe(677);
    animation.height.value = 0;
    await act(() =>
      handler.onEnd?.({ height: 0, progress: 0, duration: 250, target: 2 }),
    );
    expect(style().height).toBe(844);
  } finally {
    timing.mockImplementation((value) => value);
    animation.height.value = 0;
    styles.mockRestore();
    dimensions.mockRestore();
  }
});
