import { TrueSheet } from "@lodev09/react-native-true-sheet";
import type { LegendListRef } from "@legendapp/list/react-native";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import type { PendingDialog, DialogProps, Widget } from "../../types";
import { Mode } from "../../types";
import { nextFrame, useDialogs } from "../../utils";
import { Content } from "../content";
import { useInputClearance } from "../../hooks/input-clearance/utils";
import { useDialogScroll } from "../../hooks/dialog-scroll/utils";
/**
 * Registers a native drawer beneath a surface without presenting it immediately.
 *
 * @typeParam T - Widget union rendered inside this drawer.
 * @param props - Stable ID, widget data, shared handler, detents, and native options.
 * @returns A TrueSheet whose list mounts on presentation and unmounts on dismissal.
 * @throws If children are supplied, no parent surface exists, IDs collide, or
 * the handler differs from the parent surface's handler.
 * @remarks Open through handler.dialog.open. Keyboard dismissal restores the
 * resting detent and automatic scroll offset; manual drags retain user position.
 * TrueSheet owns system insets according to mode, without a Widgeton spacer.
 */
export function Dialog<T extends Widget>({
  id,
  handler,
  detents = [0.6, 1],
  sheet: options = {},
  mode = Mode.Underlay,
  offset = 0,
  children,
  ...props
}: DialogProps<T>) {
  const registry = useDialogs();
  const sheet = useRef<TrueSheet>(null);
  const list = useRef<LegendListRef>(null);
  const scroll = useDialogScroll({
    list,
    horizontal: props.horizontal,
    onScroll: props.onScroll,
    onScrollBeginDrag: props.onScrollBeginDrag,
    onScrollEndDrag: props.onScrollEndDrag,
    onMomentumScrollEnd: props.onMomentumScrollEnd,
    onFocusCapture: props.onFocusCapture,
    onBlurCapture: props.onBlurCapture,
    onTouchStartCapture: props.onTouchStartCapture,
  });
  const pending = useRef<PendingDialog | null>(null);
  const restingDetent = useRef(0);
  const presented = useRef(false);
  const keyboard = useRef(false);
  const [visible, setVisible] = useState(false);
  const [presentation, setPresentation] = useState(0);
  const name = useId();
  const clearance = useInputClearance(true);
  if (children !== undefined)
    throw new Error("Dialog does not accept children.");
  useLayoutEffect(
    () =>
      registry.register(
        id,
        {
          open: () =>
            new Promise<void>((resolve, reject) => {
              pending.current?.reject(new Error("Dialog request superseded."));
              pending.current = { resolve, reject };
              setVisible(true);
              setPresentation((current) => current + 1);
            }),
          async close() {
            presented.current = false;
            keyboard.current = false;
            scroll.reset();
            await sheet.current?.dismiss();
            setVisible(false);
          },
          resize: (index) => sheet.current?.resize(index) ?? Promise.resolve(),
        },
        handler,
        presented.current,
      ),
    [registry, id, handler],
  );
  useLayoutEffect(() => {
    if (!visible || !pending.current) return;
    const request = pending.current;
    pending.current = null;
    if (!sheet.current) {
      request.reject(new Error("Dialog is not ready."));
      return;
    }
    void sheet.current.present().then(request.resolve, (error) => {
      setVisible(false);
      request.reject(error);
    });
  }, [visible, presentation]);
  useEffect(
    () => () => {
      pending.current?.reject(new Error("Dialog unmounted before opening."));
      pending.current = null;
    },
    [],
  );
  useEffect(() => {
    const show = KeyboardEvents.addListener("keyboardWillShow", () => {
      if (presented.current && !keyboard.current) {
        scroll.begin();
        keyboard.current = true;
      }
    });
    const hiding = KeyboardEvents.addListener("keyboardWillHide", () => {
      if (presented.current && keyboard.current) scroll.prepare();
    });
    const hide = KeyboardEvents.addListener("keyboardDidHide", () => {
      if (!presented.current || !keyboard.current) return;
      keyboard.current = false;
      const restore = scroll.finish();
      void sheet.current
        ?.resize(restingDetent.current)
        .then(nextFrame)
        .then(restore)
        .catch(() => {});
    });
    return () => {
      show.remove();
      hiding.remove();
      hide.remove();
    };
  }, []);
  return (
    <TrueSheet
      {...options}
      detents={detents}
      name={name}
      ref={sheet}
      style={styles.fill}
      backgroundColor={
        options.backgroundColor ??
        StyleSheet.flatten(props.style)?.backgroundColor
      }
      scrollableRef={list}
      insetAdjustment={mode === Mode.Edge ? "never" : "automatic"}
      scrollableOptions={{
        keyboardScrollOffset: offset + clearance,
        ...options.scrollableOptions,
        contentInsetAdjustment: mode === Mode.Edge ? "never" : "safe-area",
      }}
      onWillPresent={(event) => {
        restingDetent.current = event.nativeEvent.index;
        presented.current = true;
        keyboard.current = false;
        scroll.reset();
        options.onWillPresent?.(event);
      }}
      onDetentChange={(event) => {
        if (!keyboard.current && !KeyboardController.isVisible())
          restingDetent.current = event.nativeEvent.index;
        options.onDetentChange?.(event);
      }}
      onWillDismiss={(event) => {
        presented.current = false;
        keyboard.current = false;
        scroll.reset();
        options.onWillDismiss?.(event);
      }}
      onDidDismiss={(event) => {
        presented.current = false;
        keyboard.current = false;
        scroll.reset();
        registry.dismissed(id);
        setVisible(false);
        options.onDidDismiss?.(event);
      }}
    >
      {visible ? (
        <Content
          {...props}
          onScroll={scroll.onScroll}
          onScrollBeginDrag={scroll.onScrollBeginDrag}
          onScrollEndDrag={scroll.onScrollEndDrag}
          onMomentumScrollEnd={scroll.onMomentumScrollEnd}
          onFocusCapture={scroll.onFocusCapture}
          onBlurCapture={scroll.onBlurCapture}
          onTouchStartCapture={scroll.onTouchStartCapture}
          mode={mode}
          offset={offset}
          native
          listRef={list}
        />
      ) : null}
    </TrueSheet>
  );
}
/** Shared flex styles that let content participate in native layout without absolute positioning. */
const styles = StyleSheet.create({ fill: { flex: 1 } });
