import type {
  LegendListProps,
  LegendListRef,
  LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import type { TrueSheetProps } from "@lodev09/react-native-true-sheet";
import type {
  ComponentRef,
  PropsWithChildren,
  ReactElement,
  ReactNode,
  Ref,
  RefObject,
} from "react";
import type { View, ScrollViewProps } from "react-native";
import type { KeyboardAwareScrollViewRef } from "react-native-keyboard-controller";
import type { SharedValue } from "react-native-reanimated";

export enum Mode {
  None = 0,
  Scroll = 1,
  Offset = 2,
}
export type WidgetId = string | number;
export type ScrollPosition = "top" | "center" | "bottom" | number;
export type RouteParams = Record<string, unknown>;
export type ViewInstance = ComponentRef<typeof View>;
export type NativeTarget = Pick<ViewInstance, "measureInWindow"> & {
  focus?: () => void;
};
export type TargetRef = RefObject<NativeTarget | null>;
export type ThresholdInfo = { distanceFromEnd: number; signal: AbortSignal };
export type ThresholdHandler = (info: ThresholdInfo) => void | Promise<unknown>;
export type ThresholdSettings = {
  threshold?: number;
  onThreshold?: ThresholdHandler;
  onLoadError?: (error: unknown, id?: WidgetId) => void;
};
export type Widget<Type = unknown, Props = unknown> = {
  id: WidgetId;
  type: Type;
  props: Props;
  target?: TargetRef;
  onThreshold?: ThresholdHandler;
};
export type WidgetRenderer<T extends Widget = Widget> = (
  widget: T,
) => ReactNode;
export type WidgetListProps<T extends Widget = Widget> = Omit<
  LegendListProps<T>,
  | "children"
  | "data"
  | "renderItem"
  | "keyExtractor"
  | "stickyHeaderIndices"
  | "stickyHeaderConfig"
  | "onStickyHeaderChange"
  | "onEndReached"
  | "onEndReachedThreshold"
> &
  ThresholdSettings & {
    widgets: readonly T[];
    render: WidgetRenderer<T>;
  };
export type SurfaceProps<T extends Widget = Widget> = Omit<
  WidgetListProps<T>,
  "renderScrollComponent"
> & {
  handler?: Ref<Handlers<T>>;
  mode?: Mode;
  offset?: number;
  children?: ReactNode;
};
export type DialogOptions = Omit<
  TrueSheetProps,
  | "children"
  | "scrollableRef"
  | "header"
  | "headerStyle"
  | "headerOptions"
  | "footer"
  | "footerStyle"
  | "footerOptions"
  | "name"
  | "style"
  | "detents"
>;
export type DialogProps<T extends Widget = Widget> = Omit<
  SurfaceProps<T>,
  "children" | "id"
> & {
  id: WidgetId;
  children?: never;
  detents?: TrueSheetProps["detents"];
  sheet?: DialogOptions;
};
export type DialogActions = {
  open: (id: WidgetId) => Promise<void>;
  close: () => Promise<void>;
  resize: (index: number) => Promise<void>;
};
export type DialogControls = {
  open: () => Promise<void>;
  close: () => Promise<void>;
  resize: (index: number) => Promise<void>;
};
export type DialogRegistry = {
  handler: unknown;
  dismissed: (id: WidgetId) => void;
  actions: DialogActions;
  register: (
    id: WidgetId,
    controls: DialogControls,
    handler: unknown,
  ) => () => void;
};
export type PendingDialog = {
  resolve: () => void;
  reject: (error: unknown) => void;
};
export type FocusOptions = { target?: TargetRef; position?: ScrollPosition };
export type Handlers<T extends Widget = Widget> = Pick<
  LegendListRef,
  | "scrollToIndex"
  | "scrollToOffset"
  | "scrollToEnd"
  | "getScrollableNode"
  | "getNativeScrollRef"
> & {
  dialog: DialogActions;
  scroll: (id: T["id"], position?: ScrollPosition) => Promise<void>;
  focus: (id: WidgetId, options?: FocusOptions) => Promise<void>;
  reveal: (id: WidgetId, options?: FocusOptions) => Promise<void>;
  assureFocusedInputVisible: () => void;
  navigate: (name: string, params?: RouteParams) => void;
  goBack: () => void;
};
export type SafeGeometry = {
  viewport: number;
  content: number;
  bottom: number;
  scroll: number;
};
export type ContentMetrics = {
  items?: number;
  header: number;
  footer: number;
  native: number;
};
export type ContentSpacing = { padding: number; gap: number; minimum: number };
export type ListState = Pick<
  ReturnType<LegendListRef["getState"]>,
  "data" | "positionAtIndex" | "sizeAtIndex"
>;
export type ContentProps<T extends Widget = Widget> = SurfaceProps<T> & {
  native?: boolean;
  listRef?: RefObject<LegendListRef | null>;
};
export type ScreenProps<T extends Widget = Widget> = WidgetListProps<T> & {
  geometry: SafeGeometry;
  native: boolean;
  offset: number;
  listRef: RefObject<LegendListRef | null>;
  keyboardRef: RefObject<KeyboardAwareScrollViewRef | null>;
  viewportRef: RefObject<ViewInstance | null>;
  onContentHeight: (height: number) => void;
  frameRef: RefObject<MeasuredTarget | null>;
};
export type InternalListProps<T extends Widget> = WidgetListProps<T> & {
  listRef: RefObject<LegendListRef | null>;
};
export type ScrollSettingsValue = {
  enabled: boolean;
  bottomOffset: number;
  extraKeyboardSpace: number;
  scrollRef: RefObject<KeyboardAwareScrollViewRef | null> | undefined;
  footerShift?: SharedValue<number>;
};
export type KeyboardScrollerProps = ScrollViewProps & {
  ref?: Ref<KeyboardAwareScrollViewRef>;
};
export type CaretPosition = { target: number; y: number };
export type InsetEdgeProps = {
  edge: "top" | "bottom";
  inset: number;
  slot: WidgetListProps["ListHeaderComponent"];
  onHeight?: (height: number) => void;
  footerShift?: SharedValue<number>;
};
export type ViewportProps = PropsWithChildren<{
  contentHeight: number;
  style?: ScrollViewProps["style"];
}>;
export type WidgetItemProps<T extends Widget = Widget> = { widget: T };
export type WidgetItemComponent = <T extends Widget>(
  props: WidgetItemProps<T>,
) => ReactElement;
export type WidgetRenderInfo<T extends Widget> = LegendListRenderItemProps<T>;
export type WidgetInventory<T extends Widget> = {
  loaders: Map<string, T>;
  lastLoader: T | undefined;
};
export type TargetRegistry = Map<WidgetId, TargetRef>;
export type MeasuredTarget = { y: number; height: number };
export type EndDistance = { distanceFromEnd: number };

export type SetScrollRef = (
  value: KeyboardAwareScrollViewRef | null,
) => void | (() => void);
