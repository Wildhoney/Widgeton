import { useCallback, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { Layout, Mode, type EndReachedInfo, type Handlers } from "widgeton";
import { Widget, type AppWidgets, type TaskWidget } from "../../types";
import { useTasks } from "../../store/utils";
import { styles } from "../../theme/utils";
import { pageWidgets, render } from "../../registry/utils";
export function HomeScreen() {
  const handler = useRef<Handlers<AppWidgets>>(null);
  const store = useTasks();
  const [limit, setLimit] = useState(3);
  const [loading, setLoading] = useState(false);
  const [short, setShort] = useState(false);
  const cache = useRef(new Map<string, TaskWidget>());
  const filtered = store.tasks.filter(
    (task) => store.filter === "all" || task.done === (store.filter === "done"),
  );
  const visibleIds = JSON.stringify(
    filtered.slice(0, limit).map((task) => task.id),
  );
  const taskWidgets = useMemo(() => {
    const ids = JSON.parse(visibleIds) as string[];
    const next = new Map<string, TaskWidget>();
    for (const id of ids)
      next.set(
        id,
        cache.current.get(id) ?? {
          id: `task:${id}`,
          type: Widget.Task,
          props: { id },
        },
      );
    cache.current = next;
    return [...next.values()];
  }, [visibleIds]);
  const hasMore = limit < filtered.length;
  const toggleShort = useCallback(() => {
    setShort((value) => !value);
    setLoading(false);
  }, []);
  const loadMore = useCallback(async ({ signal }: EndReachedInfo) => {
    setLoading(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 350));
      if (!signal.aborted) setLimit((value) => value + 3);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);
  const quickAdd = useMemo(
    () =>
      ({
        id: "quick-add",
        type: Widget.QuickAdd,
        props: { compact: short },
      }) satisfies AppWidgets,
    [short],
  );
  const pagination = useMemo(
    () =>
      ({
        id: "pagination",
        type: Widget.Pagination,
        props: {
          loaded: store.loaded,
          loading,
          short,
          visible: taskWidgets.length,
          total: filtered.length,
          onToggle: toggleShort,
        },
        onEndReached: store.loaded && hasMore && !short ? loadMore : undefined,
      }) satisfies AppWidgets,
    [
      store.loaded,
      loading,
      short,
      taskWidgets.length,
      filtered.length,
      toggleShort,
      hasMore,
      loadMore,
    ],
  );
  const widgets = useMemo(
    () =>
      [
        ...(!short
          ? [pageWidgets.welcome, pageWidgets.toolbar, ...taskWidgets]
          : []),
        quickAdd,
        ...(!short ? [pageWidgets.actions] : []),
        pagination,
      ] satisfies readonly AppWidgets[],
    [short, taskWidgets, quickAdd, pagination],
  );
  return (
    <View style={styles.screen}>
      <Layout<AppWidgets>
        handler={handler}
        widgets={widgets}
        render={render}
        mode={Mode.Scroll}
        estimatedItemSize={150}
        onEndReachedThreshold={0.25}
        onLoadError={() => store.setMessage("Could not load the next page.")}
        contentContainerStyle={{ paddingBottom: 12 }}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}
