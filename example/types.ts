import type { Widgets as Item } from "widgeton";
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
export type WelcomeWidget = Item<Widget.Welcome, Record<string, never>>;
export type ToolbarWidget = Item<Widget.Toolbar, Record<string, never>>;
export type TaskActionsWidget = Item<Widget.TaskActions, Record<string, never>>;
export type DetailHeaderWidget = Item<
  Widget.DetailHeader,
  Record<string, never>
>;
export type DetailWidget = Item<Widget.Detail, Record<string, never>>;
export type DetailNotesWidget = Item<Widget.DetailNotes, Record<string, never>>;
export type DetailActionsWidget = Item<
  Widget.DetailActions,
  Record<string, never>
>;
export type TitleInputWidget = Item<Widget.TitleInput, Record<string, never>>;
export type NotesInputWidget = Item<Widget.NotesInput, Record<string, never>>;
export type FormActionsWidget = Item<Widget.FormActions, Record<string, never>>;
export type DeleteMessageWidget = Item<
  Widget.DeleteMessage,
  Record<string, never>
>;
export type DeleteActionsWidget = Item<
  Widget.DeleteActions,
  Record<string, never>
>;
export type TaskWidget = Item<Widget.Task, TaskRowProps>;
export type QuickAddWidget = Item<Widget.QuickAdd, QuickAddProps>;
export type DialogHeaderWidget = Item<Widget.DialogHeader, DialogHeaderProps>;
export type PaginationWidget = Item<Widget.Pagination, PaginationProps>;

export type Widgets =
  | WelcomeWidget
  | ToolbarWidget
  | TaskWidget
  | QuickAddWidget
  | TaskActionsWidget
  | DetailHeaderWidget
  | DetailWidget
  | DetailNotesWidget
  | DetailActionsWidget
  | DialogHeaderWidget
  | TitleInputWidget
  | NotesInputWidget
  | FormActionsWidget
  | DeleteMessageWidget
  | DeleteActionsWidget
  | PaginationWidget;
