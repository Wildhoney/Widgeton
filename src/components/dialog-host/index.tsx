import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { TrueSheet } from "@lodev09/react-native-true-sheet";
import { DialogContext } from "../../utils";
import type {
  DialogActions,
  DialogState,
  LayoutProps,
  PendingDialog,
  Widgets,
} from "../../types";
import { Surface } from "../surface";
import { Sheet } from "../sheet";
export function DialogHost<T extends Widgets>(props: LayoutProps<T>) {
  const sheet = useRef<TrueSheet>(null);
  const name = useId();
  const [state, setState] = useState<DialogState<T>>({
    version: 0,
    widgets: [],
    options: {},
  });
  const pending = useRef<PendingDialog | null>(null);
  const mounted = useRef(true);
  const updates = useRef<PendingDialog[]>([]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      pending.current?.reject(
        new Error("Layout unmounted before the dialog opened."),
      );
      pending.current = null;
      updates.current.forEach((update) =>
        update.reject(new Error("Layout unmounted before the dialog updated.")),
      );
      updates.current = [];
    };
  }, []);
  useLayoutEffect(() => {
    const committed = updates.current;
    updates.current = [];
    committed.forEach((update) => update.resolve());
    const request = pending.current;
    if (!request) return;
    pending.current = null;
    if (!sheet.current) {
      request.reject(new Error("Dialog host is not ready."));
      return;
    }
    void sheet.current.present().then(request.resolve, request.reject);
  }, [state]);
  const actions = useMemo<DialogActions<T>>(
    () => ({
      dialog: {
        open(widgets, options = {}) {
          if (!mounted.current)
            return Promise.reject(new Error("Layout is no longer mounted."));
          return new Promise<void>((resolve, reject) => {
            pending.current?.reject(new Error("Dialog request superseded."));
            updates.current.forEach((update) =>
              update.reject(
                new Error("Dialog update superseded by a new dialog."),
              ),
            );
            updates.current = [];
            pending.current = { resolve, reject };
            setState((current) => ({
              version: current.version + 1,
              widgets,
              options,
            }));
          });
        },
        update(widgets) {
          if (!mounted.current)
            return Promise.reject(new Error("Layout is no longer mounted."));
          return new Promise<void>((resolve, reject) => {
            updates.current.push({ resolve, reject });
            setState((current) => ({ ...current, widgets }));
          });
        },
        close: () => sheet.current?.dismiss() ?? Promise.resolve(),
        resize: (index) => sheet.current?.resize(index) ?? Promise.resolve(),
      },
    }),
    [],
  );
  return (
    <DialogContext.Provider value={actions}>
      <Surface {...props} />
      <Sheet
        {...state}
        render={props.render}
        name={name}
        sheetRef={sheet}
        onDismiss={(event) => state.options.onDidDismiss?.(event)}
      />
    </DialogContext.Provider>
  );
}
