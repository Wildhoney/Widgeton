import { createElement } from "react";
import type { WidgetRenderer } from "widgeton";
import { Widget, type Widgets } from "../types";
import { WelcomeWidget } from "../components/welcome-widget";
import { TaskToolbarWidget } from "../components/task-toolbar-widget";
import { TaskRow } from "../components/task-row";
import { QuickAddWidget } from "../components/quick-add-widget";
import { TaskActions } from "../components/task-actions";
import { DetailHeaderWidget } from "../components/detail-header-widget";
import { DetailWidget } from "../components/detail-widget";
import { DetailNotesWidget } from "../components/detail-notes-widget";
import { DetailActionsWidget } from "../components/detail-actions-widget";
import { DialogHeader } from "../components/dialog-header";
import { TitleWidget } from "../components/title-widget";
import { NotesWidget } from "../components/notes-widget";
import { FormActions } from "../components/form-actions";
import { DeleteWidget } from "../components/delete-widget";
import { DeleteActions } from "../components/delete-actions";
import { PaginationWidget } from "../components/pagination-widget";
import { DemoHeader } from "../components/demo-header";
import { DemoLink } from "../components/demo-link";
import { ProfileField } from "../components/profile-field";
import { PreferencesWidget } from "../components/preferences-widget";
import { ReviewWidget } from "../components/review-widget";
import { OnboardingActions } from "../components/onboarding-actions";
import { InterestWidget } from "../components/interest-widget";
import { InterestStatus } from "../components/interest-status";
import { PlaygroundInput } from "../components/playground-input";
import { PlaygroundTools } from "../components/playground-tools";
import { DemoText } from "../components/demo-text";

export const pageWidgets = {
  welcome: { id: "welcome", type: Widget.Welcome, props: {} },
  toolbar: { id: "toolbar", type: Widget.Toolbar, props: {} },
  actions: { id: "actions", type: Widget.TaskActions, props: {} },
  back: { id: "back", type: Widget.DetailHeader, props: {} },
  detail: { id: "detail", type: Widget.Detail, props: {} },
  notes: { id: "notes", type: Widget.DetailNotes, props: {} },
  detailActions: { id: "actions", type: Widget.DetailActions, props: {} },
} satisfies Record<string, Widgets>;

export const render: WidgetRenderer<Widgets> = (item) => {
  switch (item.type) {
    case Widget.Welcome:
      return createElement(WelcomeWidget);
    case Widget.Toolbar:
      return createElement(TaskToolbarWidget);
    case Widget.Task:
      return createElement(TaskRow, item.props);
    case Widget.QuickAdd:
      return createElement(QuickAddWidget, item.props);
    case Widget.TaskActions:
      return createElement(TaskActions);
    case Widget.DetailHeader:
      return createElement(DetailHeaderWidget);
    case Widget.Detail:
      return createElement(DetailWidget);
    case Widget.DetailNotes:
      return createElement(DetailNotesWidget);
    case Widget.DetailActions:
      return createElement(DetailActionsWidget);
    case Widget.DialogHeader:
      return createElement(DialogHeader, item.props);
    case Widget.TitleInput:
      return createElement(TitleWidget);
    case Widget.NotesInput:
      return createElement(NotesWidget);
    case Widget.FormActions:
      return createElement(FormActions);
    case Widget.DeleteMessage:
      return createElement(DeleteWidget);
    case Widget.DeleteActions:
      return createElement(DeleteActions);
    case Widget.Pagination:
      return createElement(PaginationWidget, item.props);
    case Widget.DemoHeader:
      return createElement(DemoHeader, item.props);
    case Widget.DemoLink:
      return createElement(DemoLink, item.props);
    case Widget.ProfileField:
      return createElement(ProfileField, item.props);
    case Widget.Preferences:
      return createElement(PreferencesWidget);
    case Widget.Review:
      return createElement(ReviewWidget);
    case Widget.OnboardingActions:
      return createElement(OnboardingActions, item.props);
    case Widget.Interest:
      return createElement(InterestWidget, item.props);
    case Widget.InterestStatus:
      return createElement(InterestStatus, item.props);
    case Widget.PlaygroundInput:
      return createElement(PlaygroundInput, item.props);
    case Widget.PlaygroundTools:
      return createElement(PlaygroundTools, item.props);
    case Widget.DemoText:
      return createElement(DemoText, item.props);
  }
};
