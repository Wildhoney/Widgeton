import { scheduleOnRN } from "react-native-worklets";
import { useEffect, useRef, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  useAnimatedReaction,
  withTiming,
} from "react-native-reanimated";
import {
  useKeyboardHandler,
  KeyboardController,
} from "react-native-keyboard-controller";
import type { MeasuredTarget, ViewportProps, ViewInstance } from "../../types";
import { keyboardOverlap, ResizeContext, shouldResize } from "../../utils";

/**
 * Animates the viewport only when natural content fits above the keyboard.
 *
 * @param props - Natural content height, native ownership, window origin, and children.
 * @returns A measured outer view and keyboard-driven inner viewport.
 * @remarks Long content retains its height and scrolls. Keyboard-type changes
 * are smoothed on the UI runtime instead of snapping the layout.
 * @internal
 */
export function Viewport({
  children,
  native = false,
  contentHeight,
  windowOffset = 0,
  style,
}: ViewportProps) {
  const host = useRef<ViewInstance>(null);
  const [frame, setFrame] = useState<MeasuredTarget>({ y: 0, height: 0 });
  const [keyboardHeight, setKeyboardHeight] = useState(
    () => KeyboardController.state().height,
  );
  const frameHeight = useSharedValue(0);
  const top = useSharedValue(0);
  const content = useSharedValue(contentHeight);
  const destination = useSharedValue(keyboardHeight);
  const window = useWindowDimensions();
  const animationHeight = useSharedValue(keyboardHeight);
  const displayedHeight = useSharedValue(keyboardHeight);
  const changing = useSharedValue(false);
  const target = useSharedValue(KeyboardController.state().target);
  useEffect(() => {
    content.value = contentHeight;
  }, [contentHeight, content]);
  const resizing =
    frame.height > 0
      ? shouldResize(
          contentHeight,
          frame.height,
          keyboardOverlap(
            frame.height,
            frame.y + windowOffset,
            window.height,
            keyboardHeight,
          ),
        )
      : undefined;
  useAnimatedReaction(
    () => animationHeight.value,
    (height) => {
      if (changing.value) {
        displayedHeight.value = withTiming(
          height,
          { duration: 120 },
          (finished) => {
            if (finished) {
              changing.value = false;
              destination.value = height;
              scheduleOnRN(setKeyboardHeight, height);
            }
          },
        );
      } else displayedHeight.value = height;
    },
  );
  useKeyboardHandler(
    {
      onStart(event) {
        "worklet";
        const visible = animationHeight.value > 0;
        const focusChanged =
          target.value >= 0 &&
          event.target >= 0 &&
          event.target !== target.value;
        if (
          visible &&
          (event.height > 0 || focusChanged || event.duration === 0)
        )
          changing.value = true;
        else if (event.height === 0) changing.value = false;
        if (event.target >= 0) target.value = event.target;
        if (!changing.value && event.height > 0) {
          destination.value = event.height;
          scheduleOnRN(setKeyboardHeight, event.height);
        } else if (!changing.value && native && event.height === 0) {
          scheduleOnRN(setKeyboardHeight, 0);
        }
      },
      onMove(event) {
        "worklet";
        animationHeight.value = event.height;
      },
      onInteractive(event) {
        "worklet";
        animationHeight.value = event.height;
      },
      onEnd(event) {
        "worklet";
        animationHeight.value = event.height;
        if (changing.value) {
          displayedHeight.value = withTiming(
            event.height,
            { duration: 120 },
            (finished) => {
              if (finished) {
                changing.value = false;
                destination.value = event.height;
                scheduleOnRN(setKeyboardHeight, event.height);
              }
            },
          );
        } else {
          destination.value = event.height;
          scheduleOnRN(setKeyboardHeight, event.height);
        }
      },
    },
    [native],
  );
  const animatedStyle = useAnimatedStyle(() => {
    if (frameHeight.value === 0) return { flex: 1 };
    const overlap = keyboardOverlap(
      frameHeight.value,
      top.value + windowOffset,
      window.height,
      changing.value ? displayedHeight.value : animationHeight.value,
    );
    const targetOverlap = keyboardOverlap(
      frameHeight.value,
      top.value + windowOffset,
      window.height,
      destination.value,
    );
    const resize = shouldResize(
      content.value,
      frameHeight.value,
      targetOverlap,
    );
    return { flex: 0, height: frameHeight.value - (resize ? overlap : 0) };
  });
  return (
    <View
      style={[{ flex: 1 }, style]}
      ref={host}
      onLayout={(event) => {
        const height = event.nativeEvent.layout.height;
        frameHeight.value = height;
        setFrame((current) => ({ ...current, height }));
        host.current?.measureInWindow((_x, y) => {
          top.value = y;
          setFrame({ y, height });
        });
      }}
    >
      <Animated.View testID="widgeton-keyboard-viewport" style={animatedStyle}>
        <ResizeContext.Provider value={resizing}>
          {children}
        </ResizeContext.Provider>
      </Animated.View>
    </View>
  );
}
