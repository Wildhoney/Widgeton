import { act, render } from "@testing-library/react-native";
import type { LegendListRef } from "@legendapp/list/react-native";
import * as native from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import { useNativeInputScroll } from "../src/hooks/native-input-scroll/utils";
import * as geometry from "../src/utils";

test.each([
  [430, 200],
  [300, undefined],
])(
  "native textarea at y=%i only scrolls when its full bounds overlap the keyboard",
  async (y, expected) => {
    const actual = jest.requireActual<typeof native>("react-native");
    const dimensions = jest
      .spyOn(actual, "useWindowDimensions")
      .mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 1 });
    const node = jest.spyOn(actual, "findNodeHandle").mockReturnValue(31);
    const state = jest.spyOn(KeyboardController, "state").mockReturnValue({
      ...KeyboardController.state(),
      target: 31,
      height: 335,
    });
    const measured = jest
      .spyOn(geometry, "measure")
      .mockResolvedValue({ y, height: 96 });
    const scroll = jest.fn().mockResolvedValue(undefined);
    const list = {
      current: {
        getState: () => ({ scroll: 120 }),
        getNativeScrollRef: () => ({ scrollTo: scroll }),
      } as unknown as LegendListRef,
    };
    const target = { current: { measureInWindow: jest.fn() } };
    const widgets = [{ id: "resolution", type: "input", props: {}, target }];
    let assure: (() => void) | undefined;
    function Probe() {
      assure = useNativeInputScroll({
        enabled: true,
        widgets,
        list,
        offset: 16,
        windowOffset: 47,
      });
      return null;
    }
    try {
      await render(<Probe />);
      const handler = jest
        .mocked(KeyboardEvents.addListener)
        .mock.calls.at(-1)![1];
      await act(async () => {
        handler({ ...KeyboardController.state(), duration: 250 });
      });
      if (expected === undefined) expect(scroll).not.toHaveBeenCalled();
      else
        expect(scroll).toHaveBeenLastCalledWith({
          y: expected,
          animated: true,
        });
      scroll.mockClear();
      measured.mockImplementation(async () => {
        state.mockReturnValue({ ...KeyboardController.state(), target: 32 });
        return { y, height: 96 };
      });
      await act(async () => assure?.());
      expect(scroll).not.toHaveBeenCalled();
    } finally {
      measured.mockRestore();
      state.mockRestore();
      node.mockRestore();
      dimensions.mockRestore();
    }
  },
);
