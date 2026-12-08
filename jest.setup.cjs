jest.mock("@lodev09/react-native-true-sheet", () =>
  require("@lodev09/react-native-true-sheet/mock"),
);

jest.mock("react-native-keyboard-controller", () => {
  const React = require("react");
  const mock = require("react-native-keyboard-controller/jest");
  const update = jest.fn(async () => {});

  return {
    ...mock,
    useReanimatedFocusedInput: jest.fn(() => ({
      ...mock.useReanimatedFocusedInput(),
      update,
    })),
    KeyboardAwareScrollView: jest.fn((props) =>
      React.createElement(mock.KeyboardAwareScrollView, props),
    ),
  };
});
jest.mock(
  "react-native-safe-area-context",
  () => require("react-native-safe-area-context/jest/mock").default,
);

// Animation runs natively; keep these tests focused on the real list and ref routing.
jest.mock("react-native-reanimated", () => {
  const React = require("react");
  const { Animated } = require("react-native");
  return {
    __esModule: true,
    default: { View: Animated.View },
    useSharedValue: (value) => React.useRef({ value }).current,
    useAnimatedStyle: (factory) => factory(),
    useAnimatedReaction: jest.fn(),
    useAnimatedRef: () => {
      const ref = React.useRef(null);
      return React.useCallback((value) => {
        ref.current = value;
      }, []);
    },
    useScrollViewOffset: jest.fn(() => React.useRef({ value: 0 }).current),
    withTiming: jest.fn((value) => value),
    LinearTransition: { duration: jest.fn(() => ({})) },
  };
});

jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (callback, ...args) => callback(...args),
}));
