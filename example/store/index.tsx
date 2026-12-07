import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState, type PropsWithChildren } from "react";
import type { Store, Draft, Task } from "../types";
import { StoreContext, initialTasks, isTask, KEY } from "./utils";
export function TaskStore({ children }: PropsWithChildren) {
  const [tasks, setTasks] = useState(initialTasks);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<Store["filter"]>("all");
  const [draft, setDraft] = useState<Draft>({ title: "", notes: "" });
  const [deleting, setDeleting] = useState<Task | null>(null);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(KEY)
      .then((stored) => {
        if (!active || !stored) return;
        const data: unknown = JSON.parse(stored);
        if (Array.isArray(data) && data.every(isTask)) setTasks(data);
        else setMessage("Saved tasks could not be read. Showing a fresh list.");
      })
      .catch(() => {
        if (active)
          setMessage(
            "Storage is unavailable. Changes will last for this session.",
          );
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    void AsyncStorage.setItem(KEY, JSON.stringify(tasks)).catch(() =>
      setMessage("Changes could not be saved on this device."),
    );
  }, [loaded, tasks]);

  const update: Store["update"] = (id, changes) =>
    setTasks((items) =>
      items.map((task) => (task.id === id ? { ...task, ...changes } : task)),
    );
  const create = (title: string) => {
    const task: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      notes: "",
      done: false,
    };
    setTasks((items) => [...items, task]);
    setMessage("Task added");
    return task;
  };
  const saveDraft = () => {
    if (!draft.title.trim()) return;
    if (draft.id) {
      const existing = tasks.find((task) => task.id === draft.id);
      if (!existing) return;
      const task = {
        ...existing,
        title: draft.title.trim(),
        notes: draft.notes.trim(),
      };
      update(task.id, task);
      setMessage("Task updated");
      return task;
    }
    const task = create(draft.title);
    update(task.id, { notes: draft.notes.trim() });
    return { ...task, notes: draft.notes.trim() };
  };

  return (
    <StoreContext.Provider
      value={{
        tasks,
        loaded,
        message,
        setMessage,
        filter,
        setFilter,
        draft,
        setDraft,
        deleting,
        setDeleting,
        create,
        saveDraft,
        update,
        remove: (id) => {
          setTasks((items) => items.filter((task) => task.id !== id));
          setMessage("Task deleted");
        },
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
