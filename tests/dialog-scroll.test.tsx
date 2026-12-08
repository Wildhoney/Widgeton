import { render } from "@testing-library/react-native";
import type { LegendListRef } from "@legendapp/list/react-native";
import {
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { KeyboardController } from "react-native-keyboard-controller";
import { useDialogScroll } from "../src/hooks/dialog-scroll/utils";

const event = (y: number) =>
  ({
    nativeEvent: { contentOffset: { x: 0, y } },
  }) as NativeSyntheticEvent<NativeScrollEvent>;

test.each(["imperative focus", "touch"])(
  "%s captures the baseline before Android scrolls or dispatches focus",
  async (entry) => {
    let offset = 120;
    const scrollTo = jest.fn();
    const onTouchStartCapture = jest.fn();
    const list = {
      current: {
        getState: () => ({ scroll: offset }),
        getNativeScrollRef: () => ({ scrollTo }),
      } as unknown as LegendListRef,
    };
    let controls!: ReturnType<typeof useDialogScroll>;
    function Probe() {
      controls = useDialogScroll({ list, onTouchStartCapture });
      return null;
    }
    const focused = jest
      .spyOn(TextInput.State, "currentlyFocusedInput")
      .mockReturnValue(undefined);
    const visible = jest
      .spyOn(KeyboardController, "isVisible")
      .mockReturnValue(false);
    try {
      await render(<Probe />);
      controls.onScroll(event(offset));
      if (entry === "imperative focus")
        focused.mockReturnValue(
          {} as NonNullable<
            ReturnType<typeof TextInput.State.currentlyFocusedInput>
          >,
        );
      else
        controls.onTouchStartCapture({
          nativeEvent: { target: 1 },
        } as Parameters<typeof controls.onTouchStartCapture>[0]);
      // Both React focus dispatch and keyboard-will-show can follow this scroll.
      offset = 131;
      controls.onScroll(event(offset));
      visible.mockReturnValue(true);
      controls.begin();
      offset = 220;
      controls.prepare();
      const restore = controls.finish();
      visible.mockReturnValue(false);
      restore();
      expect(scrollTo).toHaveBeenLastCalledWith({ y: 120, animated: true });
      expect(onTouchStartCapture).toHaveBeenCalledTimes(
        entry === "touch" ? 1 : 0,
      );
    } finally {
      focused.mockRestore();
      visible.mockRestore();
    }
  },
);

test.each([
  ["none", 120],
  ["drag", 150],
  ["blur", 131],
] as const)(
  "focus scrolling before keyboard-will-show preserves the right baseline after %s",
  async (intervention, expected) => {
    let offset = 120;
    const scrollTo = jest.fn();
    const onFocusCapture = jest.fn();
    const onBlurCapture = jest.fn();
    const list = {
      current: {
        getState: () => ({ scroll: offset }),
        getNativeScrollRef: () => ({ scrollTo }),
      } as unknown as LegendListRef,
    };
    let controls!: ReturnType<typeof useDialogScroll>;
    function Probe() {
      controls = useDialogScroll({ list, onFocusCapture, onBlurCapture });
      return null;
    }
    const visible = jest
      .spyOn(KeyboardController, "isVisible")
      .mockReturnValue(false);
    try {
      await render(<Probe />);
      controls.onScroll(event(offset));
      const focusEvent = { nativeEvent: { target: 1 } } as Parameters<
        typeof controls.onFocusCapture
      >[0];
      controls.onFocusCapture(focusEvent);
      // Android reveals the input before the keyboard-will-show event arrives.
      offset = 131;
      controls.onScroll(event(offset));
      if (intervention === "drag") {
        controls.onScrollBeginDrag(event(offset));
        offset = 150;
        controls.onScroll(event(offset));
        controls.onScrollEndDrag(event(offset));
      } else if (intervention === "blur") {
        controls.onBlurCapture(focusEvent);
        controls.onFocusCapture(focusEvent);
      }
      visible.mockReturnValue(true);
      controls.begin();
      offset = 220;
      controls.onScroll(event(offset));
      controls.prepare();
      const restore = controls.finish();
      visible.mockReturnValue(false);
      offset = 200;
      restore();
      expect(scrollTo).toHaveBeenLastCalledWith({
        y: expected,
        animated: true,
      });
      expect(onFocusCapture).toHaveBeenCalledWith(focusEvent);
      expect(onBlurCapture).toHaveBeenCalledTimes(
        intervention === "blur" ? 1 : 0,
      );
    } finally {
      visible.mockRestore();
    }
  },
);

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
