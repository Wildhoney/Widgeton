import { fireEvent, render, screen } from "@testing-library/react-native";
import { useContext, type ReactElement } from "react";
import * as native from "react-native";
import * as animated from "react-native-reanimated";
import {
  useKeyboardHandler,
  useReanimatedKeyboardAnimation,
  useKeyboardState,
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
    const keyboard = useKeyboardState((state) => state);
    animation.height.value = 0;
    keyboard.height = 0;
    try {
      const { rerender } = await render(
        <Viewport contentHeight={content}>
          <ResizeProbe />
        </Viewport>,
      );
      await fireEvent(
        screen.getByTestId("widgeton-keyboard-viewport").parent!,
        "layout",
        { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } },
      );
      keyboard.height = 335;
      await rerender(
        <Viewport contentHeight={content}>
          <ResizeProbe />
        </Viewport>,
      );
      expect(screen.getByTestId("resizing").props.children).toBe(
        String(content <= 509),
      );
      const handler = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
      const style = () => styles.mock.calls.at(-1)![0]();
      handler.onStart?.({ height: 335, progress: 1, duration: 250, target: 0 });
      animation.height.value = -167;
      expect(style()).toMatchObject({ flex: 0, height: moving });
      animation.height.value = -335;
      expect(style()).toMatchObject({ flex: 0, height: open });
      // Each animation frame follows the keyboard without reversing direction.
      const frames = [0, 20, 80, 167, 260, 335];
      const opening = frames.map((height) => {
        animation.height.value = -height;
        return Number(style().height);
      });
      expect(opening).toEqual([...opening].sort((a, b) => b - a));
      handler.onStart?.({ height: 0, progress: 0, duration: 250, target: 0 });
      const closing = [...frames].reverse().map((height) => {
        animation.height.value = -height;
        return Number(style().height);
      });
      expect(closing).toEqual([...closing].sort((a, b) => a - b));
      handler.onEnd?.({ height: 0, progress: 0, duration: 250, target: 0 });
      animation.height.value = 0;
      keyboard.height = 0;
      expect(style()).toMatchObject({ flex: 0, height: 844 });
    } finally {
      animation.height.value = 0;
      keyboard.height = 0;
      styles.mockRestore();
      dimensions.mockRestore();
    }
  },
);
