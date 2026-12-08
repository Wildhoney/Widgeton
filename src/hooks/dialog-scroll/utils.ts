import { useMemo, useRef } from "react";
import { KeyboardController } from "react-native-keyboard-controller";
import type { DialogScrollOptions, DialogScrollSession } from "../../types";

/** Restores keyboard-driven scrolling unless a native drag gives scroll ownership to the user. */
export function useDialogScroll(options: DialogScrollOptions) {
  const position = useRef(0);
  const session = useRef<DialogScrollSession | null>(null);
  const latest = useRef(options);
  latest.current = options;
  return useMemo(
    () => ({
      begin() {
        if (latest.current.horizontal) return;
        session.current = { offset: position.current, dragged: false };
      },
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
      reset() {
        session.current = null;
        position.current = 0;
      },
      onScroll: ((event) => {
        if (!session.current && !KeyboardController.isVisible())
          position.current = Math.max(0, event.nativeEvent.contentOffset.y);
        latest.current.onScroll?.(event);
      }) as NonNullable<DialogScrollOptions["onScroll"]>,
      onScrollBeginDrag: ((event) => {
        if (session.current) {
          session.current.dragged = true;
          session.current.restoreOffset = undefined;
          session.current.manualOffset = undefined;
        }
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
    }),
    [],
  );
}
