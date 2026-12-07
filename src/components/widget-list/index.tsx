import { LegendList } from "@legendapp/list/react-native";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { InternalListProps, EndDistance, Widgets } from "../../types";
import {
  inspectWidgets,
  widgetKey,
  widgetType,
  RendererContext,
} from "../../utils";
import { renderWidgetItem } from "./utils";
export function WidgetList<T extends Widgets>({
  widgets,
  render,
  listRef,
  onLoadError,
  getItemType = widgetType,
  threshold = 0.5,
  ...props
}: InternalListProps<T>) {
  const { loaders, lastLoader } = useMemo(
    () => inspectWidgets(widgets),
    [widgets],
  );
  const requests = useRef(new Map<string, AbortController>());
  useEffect(() => {
    requests.current.forEach((request, key) => {
      if (!loaders.has(key)) {
        request.abort();
        requests.current.delete(key);
      }
    });
  }, [loaders]);
  useEffect(
    () => () => {
      requests.current.forEach((request) => request.abort());
      requests.current.clear();
    },
    [],
  );
  const load = lastLoader?.onThreshold;
  const id = lastLoader?.id;
  const key = lastLoader ? widgetKey(lastLoader) : undefined;
  const onEndReached = useCallback(
    (info: EndDistance) => {
      if (
        !load ||
        key === undefined ||
        id === undefined ||
        requests.current.has(key)
      )
        return;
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
