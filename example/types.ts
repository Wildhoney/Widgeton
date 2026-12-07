import type { Widgets } from "widgeton";
import type { ComponentRef } from "react";
import type { TextInput } from "react-native";
export type Task = { id: string; title: string; notes: string; done: boolean };
export type Draft = { id?: string; title: string; notes: string };
export type Store = {
  tasks: Task[];
  loaded: boolean;
  message: string;
  setMessage: (message: string) => void;
  filter: "all" | "open" | "done";
  setFilter: (filter: "all" | "open" | "done") => void;
  draft: Draft;
  setDraft: (draft: Draft) => void;
  deleting: Task | null;
  setDeleting: (task: Task | null) => void;
  create: (title: string) => Task;
  saveDraft: () => Task | undefined;
  update: (id: string, changes: Partial<Omit<Task, "id">>) => void;
  remove: (id: string) => void;
};

export enum Widget {
  Welcome = "welcome",
  Toolbar = "toolbar",
  Task = "task",
  QuickAdd = "quick-add",
  TaskActions = "task-actions",
  DetailHeader = "detail-header",
  Detail = "detail",
  DetailNotes = "detail-notes",
  DetailActions = "detail-actions",
  DialogHeader = "dialog-header",
  TitleInput = "title-input",
  NotesInput = "notes-input",
  FormActions = "form-actions",
  DeleteMessage = "delete-message",
  DeleteActions = "delete-actions",
  Pagination = "pagination",
}
export type DialogHeaderProps = { title: string };
export type TaskRowProps = { id: string };
export type Routes = { index: undefined; details: { id: string } };

export type InputInstance = ComponentRef<typeof TextInput>;
export type QuickAddProps = { compact?: boolean };

export type PaginationProps = {
  loaded: boolean;
  loading: boolean;
  short: boolean;
  visible: number;
  total: number;
  onToggle: () => void;
};
export type TaskWidget = Widgets<Widget.Task, TaskRowProps>;
export type AppWidgets =
  | Widgets<
      | Widget.Welcome
      | Widget.Toolbar
      | Widget.TaskActions
      | Widget.DetailHeader
      | Widget.Detail
      | Widget.DetailNotes
      | Widget.DetailActions
      | Widget.TitleInput
      | Widget.NotesInput
      | Widget.FormActions
      | Widget.DeleteMessage
      | Widget.DeleteActions,
      Record<string, never>
    >
  | TaskWidget
  | Widgets<Widget.QuickAdd, QuickAddProps>
  | Widgets<Widget.DialogHeader, DialogHeaderProps>
  | Widgets<Widget.Pagination, PaginationProps>;
