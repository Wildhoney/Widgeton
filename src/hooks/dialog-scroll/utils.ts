import { useMemo, useRef } from "react";
import { TextInput } from "react-native";
import { KeyboardController } from "react-native-keyboard-controller";
import type { DialogScrollOptions, DialogScrollSession } from "../../types";

/**
 * Restores automatic dialog scrolling while preserving deliberate user drags.
 *
 * @param options - Local list ref, orientation, and user event callbacks to forward.
 * @returns Stable keyboard-session controls and native event handlers.
 * @remarks Focus or touch snapshots precede Android's early native adjustments.
 * Deferred restoration becomes inert when its session is reset or replaced.
 * @internal
 */
export function useDialogScroll(options: DialogScrollOptions) {
  const position = useRef(0);
  const focusedPosition = useRef<number | null>(null);
  const focusedTarget =
    useRef<ReturnType<typeof TextInput.State.currentlyFocusedInput>>(null);
  const session = useRef<DialogScrollSession | null>(null);
  const latest = useRef(options);
  latest.current = options;
  return useMemo(
    () => ({
      /** Snapshots the offset before one keyboard session. */
      begin() {
        if (latest.current.horizontal) return;
        session.current = {
          offset: focusedPosition.current ?? position.current,
          dragged: false,
        };
        focusedPosition.current = null;
        focusedTarget.current = TextInput.State.currentlyFocusedInput();
      },
      /** Freezes the chosen restoration offset before native keyboard insets disappear. */
      prepare() {
        const saved = session.current;
        if (saved)
          saved.restoreOffset = saved.dragged
            ? (saved.manualOffset ??
              Math.max(
                0,
                latest.current.list.current?.getState().scroll ?? saved.offset,
              ))
            : saved.offset;
      },
      /** Returns a guarded callback to restore only this completed session. */
      finish() {
        const saved = session.current;
        return () => {
          if (!saved || session.current !== saved) return;
          session.current = null;
          const list = latest.current.list.current;
          if (!list) return;
          const offset =
            saved.restoreOffset ??
            (saved.dragged
              ? Math.max(0, list.getState().scroll)
              : saved.offset);
          position.current = offset;
          if (Math.abs(list.getState().scroll - offset) > 1)
            list.getNativeScrollRef()?.scrollTo({
              y: offset,
              animated: true,
            });
        };
      },
      /** Invalidates deferred restoration when a dialog opens, closes, or unmounts. */
      reset() {
        session.current = null;
        position.current = 0;
        focusedPosition.current = null;
        focusedTarget.current = null;
      },
      onScroll: ((event) => {
        if (!session.current && !KeyboardController.isVisible()) {
          const target = TextInput.State.currentlyFocusedInput();
          if (
            target &&
            target !== focusedTarget.current &&
            focusedPosition.current === null
          )
            focusedPosition.current = position.current;
          focusedTarget.current = target;
          if (focusedPosition.current === null)
            position.current = Math.max(0, event.nativeEvent.contentOffset.y);
        }
        latest.current.onScroll?.(event);
      }) as NonNullable<DialogScrollOptions["onScroll"]>,
      onScrollBeginDrag: ((event) => {
        focusedPosition.current = null;
        focusedTarget.current = TextInput.State.currentlyFocusedInput();
        if (session.current) {
          session.current.dragged = true;
          session.current.restoreOffset = undefined;
          session.current.manualOffset = undefined;
        } else
          position.current = Math.max(0, event.nativeEvent.contentOffset.y);
        latest.current.onScrollBeginDrag?.(event);
      }) as NonNullable<DialogScrollOptions["onScrollBeginDrag"]>,
      onScrollEndDrag: ((event) => {
        if (session.current?.dragged)
          session.current.manualOffset = Math.max(
            0,
            event.nativeEvent.contentOffset.y,
          );
        latest.current.onScrollEndDrag?.(event);
      }) as NonNullable<DialogScrollOptions["onScrollEndDrag"]>,
      onMomentumScrollEnd: ((event) => {
        if (session.current?.dragged)
          session.current.manualOffset = Math.max(
            0,
            event.nativeEvent.contentOffset.y,
          );
        latest.current.onMomentumScrollEnd?.(event);
      }) as NonNullable<DialogScrollOptions["onMomentumScrollEnd"]>,
      onFocusCapture: ((event) => {
        if (
          !latest.current.horizontal &&
          !session.current &&
          !KeyboardController.isVisible()
        )
          focusedPosition.current = position.current;
        latest.current.onFocusCapture?.(event);
      }) as NonNullable<DialogScrollOptions["onFocusCapture"]>,
      onTouchStartCapture: ((event) => {
        if (
          !latest.current.horizontal &&
          !session.current &&
          !KeyboardController.isVisible()
        )
          focusedPosition.current = position.current;
        latest.current.onTouchStartCapture?.(event);
      }) as NonNullable<DialogScrollOptions["onTouchStartCapture"]>,
      onBlurCapture: ((event) => {
        if (!session.current) {
          focusedPosition.current = null;
          focusedTarget.current = null;
          position.current = Math.max(
            0,
            latest.current.list.current?.getState().scroll ?? position.current,
          );
        }
        latest.current.onBlurCapture?.(event);
      }) as NonNullable<DialogScrollOptions["onBlurCapture"]>,
    }),
    [],
  );
}
