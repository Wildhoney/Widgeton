import type {
  LegendListProps,
  LegendListRef,
  LegendListRenderItemProps,
} from "@legendapp/list/react-native";
import type {
  TrueSheet,
  TrueSheetProps,
} from "@lodev09/react-native-true-sheet";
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
export type Widgets<Type = unknown, Props = unknown> = {
  id: WidgetId;
  type: Type;
  props: Props;
  target?: TargetRef;
  onThreshold?: ThresholdHandler;
};
export type WidgetRenderer<T extends Widgets = Widgets> = (
  widget: T,
) => ReactNode;
export type WidgetListProps<T extends Widgets = Widgets> = Omit<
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
export type LayoutProps<T extends Widgets = Widgets> = Omit<
  WidgetListProps<T>,
  "renderScrollComponent"
> & {
  handler?: Ref<Handlers<T>>;
  mode?: Mode;
  offset?: number;
};
export type DialogOptions<T extends Widgets = Widgets> = Omit<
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
> &
  Pick<
    LayoutProps<T>,
    "style" | "offset" | "threshold" | "onThreshold" | "onLoadError"
  > & {
    render?: WidgetRenderer<T>;
    listProps?: Omit<
      LayoutProps<T>,
      | "widgets"
      | "render"
      | "handler"
      | "style"
      | "offset"
      | "threshold"
      | "onThreshold"
      | "onLoadError"
    >;
  };
export type DialogHandle<T extends Widgets = Widgets> = {
  open: (widgets: readonly T[], options?: DialogOptions<T>) => Promise<void>;
  update: (widgets: readonly T[]) => Promise<void>;
  close: () => Promise<void>;
  resize: (index: number) => Promise<void>;
};
export type DialogActions<T extends Widgets = Widgets> = {
  dialog: DialogHandle<T>;
};
export type FocusOptions = { target?: TargetRef; position?: ScrollPosition };
export type Handlers<T extends Widgets = Widgets> = Pick<
  LegendListRef,
  | "scrollToIndex"
  | "scrollToOffset"
  | "scrollToEnd"
  | "getScrollableNode"
  | "getNativeScrollRef"
> &
  DialogActions<T> & {
    scroll: (id: WidgetId, position?: ScrollPosition) => Promise<void>;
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
export type DialogState<T extends Widgets = Widgets> = {
  version: number;
  widgets: readonly T[];
  options: DialogOptions<T>;
};
export type PendingDialog = {
  resolve: () => void;
  reject: (error: unknown) => void;
};
export type SheetProps<T extends Widgets = Widgets> = DialogState<T> & {
  render: WidgetRenderer<T>;
  name: string;
  sheetRef: RefObject<TrueSheet | null>;
  onDismiss: NonNullable<TrueSheetProps["onDidDismiss"]>;
};
export type SurfaceProps<T extends Widgets = Widgets> = LayoutProps<T> & {
  native?: boolean;
  listRef?: RefObject<LegendListRef | null>;
};
export type ScreenProps<T extends Widgets = Widgets> = WidgetListProps<T> & {
  geometry: SafeGeometry;
  native: boolean;
  offset: number;
  listRef: RefObject<LegendListRef | null>;
  keyboardRef: RefObject<KeyboardAwareScrollViewRef | null>;
  viewportRef: RefObject<ViewInstance | null>;
  onContentHeight: (height: number) => void;
  frameRef: RefObject<MeasuredTarget | null>;
};
export type InternalListProps<T extends Widgets> = WidgetListProps<T> & {
  listRef: RefObject<LegendListRef | null>;
};
export type ScrollSettingsValue = {
  enabled: boolean;
  bottomOffset: number;
  extraKeyboardSpace: number;
  scrollRef: RefObject<KeyboardAwareScrollViewRef | null> | undefined;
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
  keyboardSpace?: boolean;
  bottomGap?: number;
};
export type ViewportProps = PropsWithChildren<{
  contentHeight: number;
  style?: ScrollViewProps["style"];
}>;
export type WidgetItemProps<T extends Widgets = Widgets> = { widget: T };
export type WidgetItemComponent = <T extends Widgets>(
  props: WidgetItemProps<T>,
) => ReactElement;
export type WidgetRenderInfo<T extends Widgets> = LegendListRenderItemProps<T>;
export type WidgetInventory<T extends Widgets> = {
  loaders: Map<string, T>;
  lastLoader: T | undefined;
};
export type TargetRegistry = Map<WidgetId, TargetRef>;
export type MeasuredTarget = { y: number; height: number };
export type EndDistance = { distanceFromEnd: number };

export type SetScrollRef = (
  value: KeyboardAwareScrollViewRef | null,
) => void | (() => void);
