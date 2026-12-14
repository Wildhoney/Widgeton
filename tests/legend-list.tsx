import type {
  LegendListProps,
  LegendListRef,
} from "@legendapp/list/react-native";
import type { Ref } from "react";

import type { Widget } from "../src/types";

type ObservedList = { props: LegendListProps<Widget>; ref: Ref<LegendListRef> };
const mockLists = new Map<readonly Widget[], ObservedList>();
let mockInitialLayout = false;
export function provideInitialListLayout() {
  mockInitialLayout = true;
}

// Keep the real list implementation; observe the native boundary for controller tests.
jest.mock("@legendapp/list/react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const actual = jest.requireActual<
    typeof import("@legendapp/list/react-native")
  >("@legendapp/list/react-native");
  return {
    ...actual,
    LegendList: React.forwardRef<LegendListRef, LegendListProps<Widget>>(
      function ObservedLegendList(props, ref) {
        if (props.data) mockLists.set(props.data, { props, ref });
        const RealList = actual.LegendList<Widget>;
        return React.createElement(RealList, {
          ...(mockInitialLayout
            ? {
                showImmediately: true,
                estimatedListSize: { width: 390, height: 1600 },
              }
            : {}),
          ...props,
          ref,
        });
      },
    ),
  };
});

export function observedList(widgets: readonly Widget[]) {
  const list = mockLists.get(widgets);
  if (!list) throw new Error("The widget list has not rendered.");
  return list;
}

export function observedListByTestId(testID: string) {
  const list = [...mockLists.values()].findLast(
    (list) => list.props.testID === testID,
  );
  if (!list) throw new Error("The widget list has not rendered.");
  return list;
}

export function observedListRef(widgets: readonly Widget[]) {
  const ref = observedList(widgets).ref;
  if (!ref || typeof ref === "function" || !ref.current)
    throw new Error("The list ref is not attached.");
  return ref.current;
}
