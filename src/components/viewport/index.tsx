import { useEffect, useRef, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  useKeyboardHandler,
  useReanimatedKeyboardAnimation,
  useKeyboardState,
} from "react-native-keyboard-controller";
import type { MeasuredTarget, ViewportProps, ViewInstance } from "../../types";
import { keyboardOverlap, ResizeContext, shouldResize } from "../../utils";

export function Viewport({ children, contentHeight, style }: ViewportProps) {
  const host = useRef<ViewInstance>(null);
  const [frame, setFrame] = useState<MeasuredTarget>({ y: 0, height: 0 });
  const keyboardHeight = useKeyboardState((state) => state.height);
  const frameHeight = useSharedValue(0);
  const top = useSharedValue(0);
  const content = useSharedValue(contentHeight);
  const destination = useSharedValue(keyboardHeight);
  const window = useWindowDimensions();
  const animation = useReanimatedKeyboardAnimation();
  useEffect(() => {
    content.value = contentHeight;
  }, [contentHeight, content]);
  const resizing = shouldResize(
    contentHeight,
    frame.height,
    keyboardOverlap(frame.height, frame.y, window.height, keyboardHeight),
  );
  useKeyboardHandler(
    {
      onStart(event) {
        "worklet";
        if (event.height > 0) destination.value = event.height;
      },
      onEnd(event) {
        "worklet";
        destination.value = event.height;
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
      Math.abs(animation.height.value),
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
        <ResizeContext.Provider value={resizing}>
          {children}
        </ResizeContext.Provider>
      </Animated.View>
    </View>
  );
}
