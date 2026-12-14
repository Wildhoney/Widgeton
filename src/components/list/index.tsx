import { LegendList } from "@legendapp/list/react-native";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { InternalListProps, EndDistance, Widget } from "../../types";
import {
  inspectWidgets,
  widgetKey,
  widgetType,
  RendererContext,
} from "../../utils";
import { renderWidgetItem } from "./utils";
/**
 * Adapts widget data to LegendList and coordinates cancellable pagination.
 *
 * @typeParam T - Widget union whose ID and type identify native rows.
 * @param props - Widgets, renderer, native ref, list options, and pagination callbacks.
 * @returns The native list beneath a shared renderer context.
 * @remarks A list-level loader takes priority over the last widget loader.
 * Pending requests are deduplicated and aborted on ownership changes or unmount.
 * @internal
 */
export function WidgetList<T extends Widget>({
  widgets,
  render,
  listRef,
  onLoadError,
  getItemType = widgetType,
  threshold = 0.5,
  onThreshold,
  ...props
}: InternalListProps<T>) {
  const { lastLoader } = useMemo(() => inspectWidgets(widgets), [widgets]);
  const requests = useRef(new Map<string, AbortController>());
  useEffect(
    () => () => {
      requests.current.forEach((request) => request.abort());
      requests.current.clear();
    },
    [],
  );
  const load = onThreshold ?? lastLoader?.onThreshold;
  const id = onThreshold ? undefined : lastLoader?.id;
  const key = onThreshold
    ? "layout"
    : lastLoader
      ? widgetKey(lastLoader)
      : undefined;
  useEffect(() => {
    requests.current.forEach((request, requestKey) => {
      if (requestKey !== key) {
        request.abort();
        requests.current.delete(requestKey);
      }
    });
  }, [key]);
  /** Starts one loader request per owner key and reports uncancelled failures. */
  const onEndReached = useCallback(
    (info: EndDistance) => {
      if (!load || key === undefined || requests.current.has(key)) return;
      const request = new AbortController();
      requests.current.set(key, request);
      void Promise.resolve()
        .then(() => {
          if (!request.signal.aborted)
            return load({ ...info, signal: request.signal });
        })
        .catch((error: unknown) => {
          if (!request.signal.aborted) onLoadError?.(error, id);
        })
        .finally(() => {
          if (requests.current.get(key) === request)
            requests.current.delete(key);
        });
    },
    [load, key, id, onLoadError],
  );
  return (
    <RendererContext.Provider value={render}>
      <LegendList<T>
        recycleItems={false}
        {...props}
        ref={listRef}
        data={widgets}
        keyExtractor={widgetKey}
        getItemType={getItemType}
        renderItem={renderWidgetItem}
        onEndReached={onEndReached}
        onEndReachedThreshold={threshold}
      />
    </RendererContext.Provider>
  );
}
