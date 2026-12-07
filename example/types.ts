import type { Widgets as Item } from "widgeton";
import type { ComponentRef } from "react";
import type { TextInput } from "react-native";
import type { Mode } from "widgeton";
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
  DemoHeader = "demo-header",
  DemoLink = "demo-link",
  ProfileField = "profile-field",
  Preferences = "preferences",
  Review = "review",
  OnboardingActions = "onboarding-actions",
  Interest = "interest",
  InterestStatus = "interest-status",
  PlaygroundInput = "playground-input",
  PlaygroundTools = "playground-tools",
  DemoText = "demo-text",
}
export type DialogHeaderProps = { title: string };
export type TaskRowProps = { id: string };
export type OnboardingStep = "profile" | "preferences" | "review" | "complete";
export type Routes = {
  examples: undefined;
  index: undefined;
  details: { id: string };
  profile: undefined;
  preferences: undefined;
  review: undefined;
  complete: undefined;
  playground: undefined;
};
export type Profile = {
  name: string;
  email: string;
  phone: string;
  bio: string;
};
export type ProfileField = keyof Profile;
export type ProfileErrors = Partial<Record<ProfileField, string>>;
export type OnboardingStore = {
  profile: Profile;
  errors: ProfileErrors;
  interests: string[];
  reminders: boolean;
  newsletter: boolean;
  completed: boolean;
  setField: (field: ProfileField, value: string) => void;
  setErrors: (errors: ProfileErrors) => void;
  toggleInterest: (interest: string) => void;
  setReminders: (value: boolean) => void;
  setNewsletter: (value: boolean) => void;
  finish: () => void;
  reset: () => void;
};
export type DemoHeaderProps = {
  title: string;
  description: string;
  step?: number;
  back?: boolean;
};
export type DemoLinkProps = {
  title: string;
  description: string;
  destination: keyof Routes;
  color?: string;
};
export type PlaygroundProps = {
  measurements?: string;
  mode: Mode;
  long: boolean;
  setMode: (mode: Mode) => void;
  toggle: () => void;
};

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
export type DemoHeaderWidget = Item<Widget.DemoHeader, DemoHeaderProps>;
export type DemoLinkWidget = Item<Widget.DemoLink, DemoLinkProps>;
export type ProfileFieldWidget = Item<
  Widget.ProfileField,
  { field: ProfileField }
>;
export type PreferencesWidget = Item<Widget.Preferences, Record<string, never>>;
export type ReviewWidget = Item<Widget.Review, Record<string, never>>;
export type OnboardingActionsWidget = Item<
  Widget.OnboardingActions,
  { step: OnboardingStep }
>;
export type InterestWidget = Item<Widget.Interest, { label: string }>;
export type InterestStatusWidget = Item<
  Widget.InterestStatus,
  { visible: number; total: number }
>;
export type PlaygroundInputWidget = Item<
  Widget.PlaygroundInput,
  PlaygroundProps
>;
export type PlaygroundToolsWidget = Item<
  Widget.PlaygroundTools,
  PlaygroundProps
>;
export type DemoTextWidget = Item<
  Widget.DemoText,
  { title: string; body: string; color: string }
>;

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
  | PaginationWidget
  | DemoHeaderWidget
  | DemoLinkWidget
  | ProfileFieldWidget
  | PreferencesWidget
  | ReviewWidget
  | OnboardingActionsWidget
  | InterestWidget
  | InterestStatusWidget
  | PlaygroundInputWidget
  | PlaygroundToolsWidget
  | DemoTextWidget;
