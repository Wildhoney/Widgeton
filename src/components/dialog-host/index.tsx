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
    widgets: [],
    options: {},
  });
  const pending = useRef<PendingDialog | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      pending.current?.reject(
        new Error("Layout unmounted before the dialog opened."),
      );
      pending.current = null;
    };
  }, []);
  useLayoutEffect(() => {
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
            pending.current = { resolve, reject };
            setState({ widgets, options });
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
