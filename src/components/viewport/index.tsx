import { useEffect, useRef, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  useAnimatedReaction,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import {
  useKeyboardHandler,
  useReanimatedKeyboardAnimation,
  KeyboardController,
} from "react-native-keyboard-controller";
import type { MeasuredTarget, ViewportProps, ViewInstance } from "../../types";
import {
  KeyboardHeightContext,
  keyboardOverlap,
  ResizeContext,
  shouldResize,
} from "../../utils";

export function Viewport({ children, contentHeight, style }: ViewportProps) {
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
  const animation = useReanimatedKeyboardAnimation();
  const displayedHeight = useSharedValue(keyboardHeight);
  const changing = useSharedValue(false);
  const target = useSharedValue(KeyboardController.state().target);
  useEffect(() => {
    content.value = contentHeight;
  }, [contentHeight, content]);
  const resizing = shouldResize(
    contentHeight,
    frame.height,
    keyboardOverlap(frame.height, frame.y, window.height, keyboardHeight),
  );
  useAnimatedReaction(
    () => Math.abs(animation.height.value),
    (height) => {
      if (changing.value) {
        displayedHeight.value = withTiming(
          height,
          { duration: 120 },
          (finished) => {
            if (finished) {
              changing.value = false;
              destination.value = height;
              runOnJS(setKeyboardHeight)(height);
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
        const visible = Math.abs(animation.height.value) > 0;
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
          runOnJS(setKeyboardHeight)(event.height);
        }
      },
      onEnd(event) {
        "worklet";
        if (changing.value) {
          displayedHeight.value = withTiming(
            event.height,
            { duration: 120 },
            (finished) => {
              if (finished) {
                changing.value = false;
                destination.value = event.height;
                runOnJS(setKeyboardHeight)(event.height);
              }
            },
          );
        } else {
          destination.value = event.height;
          runOnJS(setKeyboardHeight)(event.height);
        }
      },
    },
    [],
  );
  const animatedStyle = useAnimatedStyle(() => {
    if (frameHeight.value === 0) return { flex: 1 };
    const overlap = keyboardOverlap(
      frameHeight.value,
      top.value,
      window.height,
      changing.value ? displayedHeight.value : Math.abs(animation.height.value),
    );
    const targetOverlap = keyboardOverlap(
      frameHeight.value,
      top.value,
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
        <KeyboardHeightContext.Provider value={displayedHeight}>
          <ResizeContext.Provider value={resizing}>
            {children}
          </ResizeContext.Provider>
        </KeyboardHeightContext.Provider>
      </Animated.View>
    </View>
  );
}
