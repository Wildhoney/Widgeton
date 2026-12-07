import { fireEvent, render, screen } from "@testing-library/react-native";
import * as native from "react-native";
import * as animated from "react-native-reanimated";
import {
  useKeyboardHandler,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import { Viewport } from "../src/components/viewport";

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
          <native.Text>Content</native.Text>
        </Viewport>,
      );
      await fireEvent(
        screen.getByTestId("widgeton-keyboard-viewport").parent!,
        "layout",
        { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } },
      );
      const handler = jest.mocked(useKeyboardHandler).mock.calls.at(-1)![0];
      const style = () => styles.mock.calls.at(-1)![0]();
      handler.onStart?.({ height: 335, progress: 1, duration: 250, target: 0 });
      animation.height.value = -167;
      expect(style()).toMatchObject({ flex: 0, height: moving });
      animation.height.value = -335;
      expect(style()).toMatchObject({ flex: 0, height: open });
      handler.onEnd?.({ height: 0, progress: 0, duration: 250, target: 0 });
      animation.height.value = 0;
      expect(style()).toMatchObject({ flex: 0, height: 844 });
    } finally {
      animation.height.value = 0;
      styles.mockRestore();
      dimensions.mockRestore();
    }
  },
);
