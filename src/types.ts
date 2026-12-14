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

/** Controls how a surface uses the live system safe-area insets. Keyboard avoidance remains active in every mode. */
export enum Mode {
  /** Disables all safe-area protection; content and backgrounds extend to every physical screen edge. */
  Edge = 0,
  /** Starts content below the top safe area, then allows it to scroll behind the system bar. Keeps bottom inset space. */
  Underlay = 1,
  /** Keeps the viewport below the top safe area throughout scrolling and preserves bottom inset space. */
  Contained = 2,
}
/** Stable string or numeric identity for a widget or declarative dialog. Numeric enums are supported. */
export type WidgetId = string | number;
/** Widget alignment within the visible viewport, or a distance in points from its top. */
export type ScrollPosition = "top" | "center" | "bottom" | number;
/** Parameters forwarded to the surrounding React Navigation navigator. */
type RouteParams = Record<string, unknown>;
/** Mounted native view instance used for viewport measurements. */
export type ViewInstance = ComponentRef<typeof View>;
/** Measurable native element that may also support imperative focus. */
export type NativeTarget = Pick<ViewInstance, "measureInWindow"> & {
  /** Gives keyboard focus to this native element, when supported. */
  focus?: () => void;
};
/** Ref to the native input or validation element associated with a widget. */
export type TargetRef = RefObject<NativeTarget | null>;
/** End-of-list distance and cancellation signal supplied to a pagination request. */
export type ThresholdInfo = {
  /** Remaining distance in points between the visible viewport and the content end. */
  distanceFromEnd: number;
  /** Cancellation signal aborted when the loader changes or the list unmounts. */
  signal: AbortSignal;
};
/** Pagination callback. Return the pending promise to prevent overlapping requests. */
type ThresholdHandler = (info: ThresholdInfo) => void | Promise<unknown>;
/** Pagination trigger, request callback, and optional error reporting shared by surfaces and dialogs. */
type ThresholdSettings = {
  /** Distance from the end as a fraction of viewport length. Defaults to 0.5. */
  threshold?: number;
  /** Loads the next page. Return its promise for deduplication and observe the supplied abort signal. */
  onThreshold?: ThresholdHandler;
  /** Receives an uncancelled pagination error and the loader widget id, when applicable. */
  onLoadError?: (error: unknown, id?: WidgetId) => void;
};
/**
 * Data for one virtualized row, identified independently of its position.
 *
 * @typeParam Type - Discriminant used by the application's renderer.
 * @typeParam Props - Payload belonging to that discriminant.
 * @remarks Keep IDs stable and preserve unchanged widget object references.
 * For focus and reveal, attach the same target ref to this widget and its
 * native input. No registration hook is required.
 */
export type Widget<Type = unknown, Props = unknown> = {
  /** Stable identity used by widget controls or dialog presentation. Numeric enums are supported. */
  id: WidgetId;
  /** Discriminant used by the application renderer and list item-type grouping. */
  type: Type;
  /** Application-owned data passed to the widget renderer. */
  props: Props;
  /** Ref attached to the native element used by focus, reveal, and dialog keyboard correction. */
  target?: TargetRef;
  /** Loads the next page. Return its promise for deduplication and observe the supplied abort signal. */
  onThreshold?: ThresholdHandler;
};
/** Converts typed widget data into React content. Return components to use hooks inside a row. */
export type WidgetRenderer<T extends Widget = Widget> = (
  widget: T,
) => ReactNode;
/** LegendList options with widget data, rendering, and cancellable pagination in place of the raw list callbacks. */
export type WidgetListProps<T extends Widget = Widget> = Omit<
  LegendListProps<T>,
  | "children"
  | "data"
  | "renderItem"
  | "keyExtractor"
  | "ListHeaderComponent"
  | "ListHeaderComponentStyle"
  | "stickyHeaderIndices"
  | "stickyHeaderConfig"
  | "onStickyHeaderChange"
  | "onEndReached"
  | "onEndReachedThreshold"
> &
  ThresholdSettings & {
    /** Ordered, immutable widget data. Reuse unchanged object references for efficient memoized rows. */
    widgets: readonly T[];
    /** Returns React content for each typed widget. Return components when a row needs hooks. */
    render: WidgetRenderer<T>;
  };
/** Props for a keyboard-aware surface. Providers are installed automatically and child dialogs share its handler. */
export type SurfaceProps<T extends Widget = Widget> = Omit<
  WidgetListProps<T>,
  "renderScrollComponent"
> & {
  /** Shared imperative handler ref. Dialogs use the same handler as their parent surface. */
  handler?: Ref<Handlers<T>>;
  /** Safe-area behavior. Defaults to Mode.Underlay and does not disable keyboard handling. */
  mode?: Mode;
  /** Desired gap in points between a focused input and keyboard. Defaults to zero. */
  offset?: number;
  /** Declarative dialogs sharing the surface registry. Dialog itself does not accept children. */
  children?: ReactNode;
};
/** Native TrueSheet presentation options; content and scroll ownership stay with Widgeton. */
type DialogOptions = Omit<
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
  | "insetAdjustment"
  | "scrollableOptions"
> & {
  /** Native scroll tuning; safe-area adjustment is owned by the dialog's mode. */
  scrollableOptions?: Omit<
    NonNullable<TrueSheetProps["scrollableOptions"]>,
    "contentInsetAdjustment"
  >;
};
/**
 * Declarative drawer registered by ID beneath a surface.
 *
 * @typeParam T - Widget union rendered inside the drawer.
 * @remarks Dialogs overlay app navigation. TrueSheet protects the device's bottom
 * safe area in Underlay and Contained modes; Edge disables that adjustment.
 * Widgeton adds no duplicate safe-area spacer. Keyboard avoidance remains active.
 * Mount other dialogs as siblings beneath the same surface.
 */
export type DialogProps<T extends Widget = Widget> = Omit<
  SurfaceProps<T>,
  "children" | "id"
> & {
  /** Stable identity used by widget controls or dialog presentation. Numeric enums are supported. */
  id: WidgetId;
  /** Unsupported: mount dialogs as siblings beneath their parent Surface. */
  children?: never;
  /** Native sheet height stops. Defaults to 60 percent and full height. */
  detents?: TrueSheetProps["detents"];
  /** Additional native TrueSheet presentation and event options. */
  sheet?: DialogOptions;
};
/** Shared controls for registered dialogs. Presentation changes are serialized and only one dialog opens at a time. */
type DialogActions = {
  /** Opens a registered dialog, waiting for any currently open drawer to close. */
  open: (id: WidgetId) => Promise<void>;
  /** Dismisses the currently open dialog. */
  close: () => Promise<void>;
  /** Moves the active native sheet to the requested detent index. */
  resize: (index: number) => Promise<void>;
};
/** Native presentation operations registered by an individual dialog. */
export type DialogControls = {
  /** Presents this dialog after the parent registry has serialized the request. */
  open: () => Promise<void>;
  /** Dismisses the currently open dialog. */
  close: () => Promise<void>;
  /** Moves the active native sheet to the requested detent index. */
  resize: (index: number) => Promise<void>;
};
/** Surface-owned dialog registrations and the serialized presentation queue. */
export type DialogRegistry = {
  /** Shared imperative handler ref. Dialogs use the same handler as their parent surface. */
  handler: unknown;
  /** Clears the active registration when its native sheet finishes dismissing. */
  dismissed: (id: WidgetId) => void;
  /** Shared serialized operations exposed through the parent surface handler. */
  actions: DialogActions;
  /**
   * Registers native controls for one dialog.
   *
   * @param id - Stable dialog identity within this surface.
   * @param controls - Native presentation, dismissal, and resize operations.
   * @param handler - Parent handler identity, or undefined to inherit it.
   * @param presented - Rebinds an already visible native sheet after ownership changes.
   * @returns A cleanup callback removing only this registration.
   * @throws If the ID is duplicated or the supplied handler belongs to another surface.
   */
  register: (
    id: WidgetId,
    controls: DialogControls,
    handler: unknown,
    presented?: boolean,
  ) => () => void;
};
/** Promise callbacks awaiting a mounted native sheet presentation. */
export type PendingDialog = {
  /** Completes the pending native presentation promise. */
  resolve: () => void;
  /** Rejects the pending native presentation promise. */
  reject: (error: unknown) => void;
};
/** Optional native target and viewport alignment for imperative focus or reveal. */
export type FocusOptions = {
  /** Overrides the widget's target ref for this focus or reveal call. */
  target?: TargetRef;
  /** Viewport alignment or top distance in points for the selected target. */
  position?: ScrollPosition;
};
/** Imperative surface controls for widget navigation, focused inputs, native dialogs, and the surrounding navigator. */
export type Handlers<T extends Widget = Widget> = Pick<
  LegendListRef,
  | "scrollToIndex"
  | "scrollToOffset"
  | "scrollToEnd"
  | "getScrollableNode"
  | "getNativeScrollRef"
> & {
  /** Serialized operations for child dialogs registered beneath the surface. */
  dialog: DialogActions;
  /** Scrolls to a widget with top, center, bottom, or numeric alignment. */
  scroll: (id: T["id"], position?: ScrollPosition) => Promise<void>;
  /** Scrolls to a mounted native target and focuses it. Rejects if the widget or focusable target is unavailable. */
  focus: (id: WidgetId, options?: FocusOptions) => Promise<void>;
  /** Scrolls to a mounted native target without focusing it or opening the keyboard. */
  reveal: (id: WidgetId, options?: FocusOptions) => Promise<void>;
  /** Rechecks focused-input visibility after validation or other layout changes. */
  assureFocusedInputVisible: () => void;
  /** Navigates through the surrounding React Navigation navigator. Requires a navigator ancestor. */
  navigate: (name: string, params?: RouteParams) => void;
  /** Returns to the previous route when the surrounding navigator can go back. */
  goBack: () => void;
};
/** Safe-area space assigned to the viewport, scrolling content, and alignment calculations. */
export type SafeGeometry = {
  /** Top safe-area space reserved outside the scrolling content. */
  viewport: number;
  /** Top safe-area spacer that participates in normal content scrolling. */
  content: number;
  /** Live bottom safe-area space after the final list item. */
  bottom: number;
  /** Top content inset included in imperative scroll alignment. */
  scroll: number;
};
/** Measured natural list dimensions, excluding keyboard spacer height. */
export type ContentMetrics = {
  /** Measured total row height before headers, footers, padding, and keyboard spacer. */
  items?: number;
  /** Measured header height, including its safe-area spacer. */
  header: number;
  /** Measured footer height, including its safe-area spacer. */
  footer: number;
  /** Total content height reported by the native scroll view, used before row measurements are available. */
  native: number;
};
/** User-supplied vertical spacing included when deciding whether the content fits above the keyboard. */
export type ContentSpacing = {
  /** Combined numeric vertical padding from list and content styles. */
  padding: number;
  /** Numeric gap between widget rows. */
  gap: number;
  /** User-defined minimum content-container height. */
  minimum: number;
};
/** LegendList geometry needed to recover natural row height independently of flex expansion. */
export type ListState = Pick<
  ReturnType<LegendListRef["getState"]>,
  "data" | "positionAtIndex" | "sizeAtIndex"
>;
/** Internal surface content options, including native-sheet ownership and a shared list ref. */
export type ContentProps<T extends Widget = Widget> = SurfaceProps<T> & {
  /** Whether a native sheet owns keyboard scrolling instead of Keyboard Controller. */
  native?: boolean;
  /** Mounted LegendList ref shared by the controller and native sheet. */
  listRef?: RefObject<LegendListRef | null>;
};
/** Measured viewport, keyboard, list refs, and safe geometry used to assemble a surface list. */
export type ScreenProps<T extends Widget = Widget> = WidgetListProps<T> & {
  /** Safe-area allocation used by layout and imperative scroll alignment. */
  geometry: SafeGeometry;
  /** Whether a native sheet owns keyboard scrolling instead of Keyboard Controller. */
  native: boolean;
  /** Desired gap in points between a focused input and keyboard. Defaults to zero. */
  offset: number;
  /** Mounted LegendList ref shared by the controller and native sheet. */
  listRef: RefObject<LegendListRef | null>;
  /** Keyboard-aware scroll-view ref used to recheck the focused input. */
  keyboardRef: RefObject<KeyboardAwareScrollViewRef | null>;
  /** Measured viewport view used for screen-space target alignment. */
  viewportRef: RefObject<ViewInstance | null>;
  /** Reports natural content height without keyboard spacer or flex expansion. */
  onContentHeight: (height: number) => void;
  /** Latest screen-space position and full height of the viewport. */
  frameRef: RefObject<MeasuredTarget | null>;
};
/** Widget list options with the ref used by the surface controller. */
export type InternalListProps<T extends Widget> = WidgetListProps<T> &
  Pick<LegendListProps<T>, "ListHeaderComponent"> & {
    /** Mounted LegendList ref shared by the controller and native sheet. */
    listRef: RefObject<LegendListRef | null>;
  };
/** Keyboard scrolling settings shared with the list scroll component. */
export type ScrollSettingsValue = {
  /** Enables input scrolling when the viewport is not resizing short content. */
  enabled: boolean;
  /** Desired gap plus input clearance above the keyboard. */
  bottomOffset: number;
  /** Adjustment that avoids counting existing bottom safe-area or parent space twice. */
  extraKeyboardSpace: number;
  /** Keyboard-aware native scroll ref attached by the list scroll component. */
  scrollRef: RefObject<KeyboardAwareScrollViewRef | null> | undefined;
};
/** Native scroll-view props and the React 19 ref forwarded to the keyboard-aware scroll view. */
export type KeyboardScrollerProps = ScrollViewProps & {
  /** React 19 native scroll-view ref, including callback-ref cleanup support. */
  ref?: Ref<KeyboardAwareScrollViewRef>;
};
/** Focused input identity and caret position within that input. */
export type CaretPosition = {
  /** Native focused-input tag used to match caret events to the current input. */
  target: number;
  /** Caret bottom relative to the focused input's top, in points. */
  y: number;
};
/** Native dialog refs and window geometry used to reveal a focused input after keyboard layout settles. */
export type NativeInputScrollOptions = {
  /** Enables the correction for vertical native-dialog content. */
  enabled: boolean;
  /** Current widgets whose target refs identify the focused native input. */
  widgets: readonly Widget[];
  /** The active list and its native scroll view. */
  list: RefObject<LegendListRef | null>;
  /** Desired space below the full focused input. */
  offset: number;
  /** Native dialog window origin relative to the main screen. */
  windowOffset: number;
};
/** Native dialog scroll events and list ref used to restore automatic keyboard scrolling. */
export type DialogScrollOptions = Pick<
  ScrollViewProps,
  | "onScroll"
  | "onScrollBeginDrag"
  | "onScrollEndDrag"
  | "onMomentumScrollEnd"
  | "onFocusCapture"
  | "onBlurCapture"
  | "onTouchStartCapture"
  | "horizontal"
> & {
  /** Active dialog list. */
  list: RefObject<LegendListRef | null>;
};
/** Scroll position before one keyboard session and whether the user took over scrolling. */
export type DialogScrollSession = {
  /** Scroll offset before automatic keyboard adjustments. */
  offset: number;
  /** A real drag prevents restoring over the user's chosen position. */
  dragged: boolean;
  /** Chosen offset captured before keyboard inset removal changes native scroll geometry. */
  restoreOffset?: number;
  /** Offset at the end of the user's drag or momentum, before native inset changes. */
  manualOffset?: number;
};
/** Header or footer slot combined with a measured system-inset spacer. */
export type InsetEdgeProps = {
  /** Whether the safe-area spacer precedes widget content or follows the footer. */
  edge: "top" | "bottom";
  /** Live system inset height in points. */
  inset: number;
  /** Optional footer component or element rendered alongside the inset spacer. */
  slot?: WidgetListProps["ListFooterComponent"];
  /** Reports the total height of the slot and spacer. */
  onHeight?: (height: number) => void;
  /** Smooths native footer repositioning when keyboard-dependent flexible space returns. */
  animate?: boolean;
};
/** Natural content height and children for the conditionally resizing keyboard viewport. */
export type ViewportProps = PropsWithChildren<{
  /** Native sheets animate keyboard avoidance themselves; restore their footer spacing as closing starts. */
  native?: boolean;
  /** Natural content height used to decide whether resizing above the keyboard is possible. */
  contentHeight: number;
  /** Screen-space origin of a native dialog window, omitted by its local view measurements. */
  windowOffset?: number;
  /** Background and layout styling applied to the outer viewport. */
  style?: ScrollViewProps["style"];
}>;
/** Widget data passed to a memoized row. */
export type WidgetItemProps<T extends Widget = Widget> = {
  /** Typed widget data whose reference controls memoized row rendering. */
  widget: T;
};
/** Generic component signature retained after memoizing a widget row. */
export type WidgetItemComponent = <T extends Widget>(
  props: WidgetItemProps<T>,
) => ReactElement;
/** LegendList render payload for one typed widget. */
export type WidgetRenderInfo<T extends Widget> = LegendListRenderItemProps<T>;
/** Validated pagination widgets keyed by stable identity, with the last loader as the list fallback. */
export type WidgetInventory<T extends Widget> = {
  /** Widget pagination callbacks keyed by stable, type-prefixed widget identity. */
  loaders: Map<string, T>;
  /** Last widget with a pagination callback, used when the list has no onThreshold prop. */
  lastLoader: T | undefined;
};
/** Screen-space vertical position and height of a native element. */
export type MeasuredTarget = {
  /** Element top in screen coordinates, in points. */
  y: number;
  /** Measured native element height in points. */
  height: number;
};
/** Distance in points from the scroll position to the end of the list. */
export type EndDistance = {
  /** Remaining distance in points between the visible viewport and the content end. */
  distanceFromEnd: number;
};

/** React 19 callback ref that may return a cleanup function. */
export type SetScrollRef = (
  value: KeyboardAwareScrollViewRef | null,
) => void | (() => void);
