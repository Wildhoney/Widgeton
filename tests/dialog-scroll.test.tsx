import { render } from "@testing-library/react-native";
import type { LegendListRef } from "@legendapp/list/react-native";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { KeyboardController } from "react-native-keyboard-controller";
import { useDialogScroll } from "../src/hooks/dialog-scroll/utils";

const event = (y: number) =>
  ({
    nativeEvent: { contentOffset: { x: 0, y } },
  }) as NativeSyntheticEvent<NativeScrollEvent>;

test.each([
  [false, false],
  [true, false],
  [false, true],
])(
  "keyboard scrolling restores its previous offset unless dragged (%s) or horizontal (%s)",
  async (dragged, horizontal) => {
    let offset = 120;
    const scrollTo = jest.fn();
    const onScroll = jest.fn();
    const onScrollBeginDrag = jest.fn();
    const onScrollEndDrag = jest.fn();
    const onMomentumScrollEnd = jest.fn();
    const list = {
      current: {
        getState: () => ({ scroll: offset }),
        getNativeScrollRef: () => ({ scrollTo }),
      } as unknown as LegendListRef,
    };
    let controls!: ReturnType<typeof useDialogScroll>;
    function Probe() {
      controls = useDialogScroll({
        list,
        onScroll,
        onScrollBeginDrag,
        onScrollEndDrag,
        onMomentumScrollEnd,
        horizontal,
      });
      return null;
    }
    const visible = jest
      .spyOn(KeyboardController, "isVisible")
      .mockReturnValue(false);
    try {
      await render(<Probe />);
      controls.onScroll(event(120));
      visible.mockReturnValue(true);
      controls.begin();
      offset = 280;
      controls.onScroll(event(offset));
      if (dragged) controls.onScrollBeginDrag(event(offset));
      if (dragged) {
        controls.onScrollEndDrag(event(270));
        controls.onMomentumScrollEnd(event(offset));
      }
      // Native inset removal may start before the JS keyboard-will-hide callback.
      offset = 284;
      controls.prepare();
      const restore = controls.finish();
      visible.mockReturnValue(false);
      // Insets and the restoring detent can generate more automatic scroll events.
      offset = 250;
      controls.onScroll(event(offset));
      restore();
      if (horizontal) expect(scrollTo).not.toHaveBeenCalled();
      else
        expect(scrollTo).toHaveBeenCalledWith({
          y: dragged ? 280 : 120,
          animated: true,
        });
      expect(onScroll).toHaveBeenCalledTimes(3);
      expect(onScrollBeginDrag).toHaveBeenCalledTimes(dragged ? 1 : 0);
      expect(onScrollEndDrag).toHaveBeenCalledTimes(dragged ? 1 : 0);
      expect(onMomentumScrollEnd).toHaveBeenCalledTimes(dragged ? 1 : 0);
    } finally {
      visible.mockRestore();
    }
  },
);

test.each(["reopen", "new keyboard"])(
  "an old keyboard restore cannot scroll a %s session",
  async (change) => {
    let offset = 40;
    const scrollTo = jest.fn();
    const list = {
      current: {
        getState: () => ({ scroll: offset }),
        getNativeScrollRef: () => ({ scrollTo }),
      } as unknown as LegendListRef,
    };
    let controls!: ReturnType<typeof useDialogScroll>;
    function Probe() {
      controls = useDialogScroll({ list });
      return null;
    }
    await render(<Probe />);
    controls.onScroll(event(offset));
    controls.begin();
    offset = 200;
    const restore = controls.finish();
    if (change === "reopen") controls.reset();
    else controls.begin();
    restore();
    expect(scrollTo).not.toHaveBeenCalled();
  },
);
