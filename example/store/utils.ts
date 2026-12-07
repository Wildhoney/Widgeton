import { createContext, useContext } from "react";
import type { Task, Store } from "../types";
export const KEY = "widgeton.tasks.v1";
export const initialTasks: Task[] = [
  {
    id: "draft",
    title: "Finish the first draft",
    notes: "Start with the outline. The rest can follow.",
    done: false,
  },
  {
    id: "coffee",
    title: "Take the long way for a coffee",
    notes: "A little fresh air before getting started.",
    done: true,
  },
  {
    id: "call",
    title: "Call someone you miss",
    notes: "Make a little time this afternoon.",
    done: false,
  },
  {
    id: "read",
    title: "Read a few pages",
    notes: "Pick up where you left off.",
    done: false,
  },
  {
    id: "walk",
    title: "Leave the afternoon a little open",
    notes: "No plans is a plan, too.",
    done: false,
  },
];

export function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "notes" in value &&
    typeof value.notes === "string" &&
    "done" in value &&
    typeof value.done === "boolean"
  );
}

export const StoreContext = createContext<Store | null>(null);

export function useTasks() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Task widgets need TaskStore.");
  return store;
}
