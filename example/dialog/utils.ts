import type { LayoutHandle } from "widgeton";
import { Widget, type AppWidgets } from "../types";
import { colors } from "../theme/utils";
export function openEditor(layout: LayoutHandle<AppWidgets>, title: string) {
  const widgets: AppWidgets[] = [
    { id: "header", type: Widget.DialogHeader, props: { title } },
    { id: "title", type: Widget.TitleInput, props: {} },
    { id: "notes", type: Widget.NotesInput, props: {} },
    { id: "save", type: Widget.FormActions, props: {} },
  ];
  return layout.dialog.open(widgets, {
    detents: [0.65, 1],
    backgroundColor: colors.paper,
    listProps: { estimatedItemSize: 160, keyboardShouldPersistTaps: "handled" },
  });
}
export function openDelete(layout: LayoutHandle<AppWidgets>) {
  return layout.dialog.open(
    [
      {
        id: "header",
        type: Widget.DialogHeader,
        props: { title: "Delete this task?" },
      },
      { id: "confirmation", type: Widget.DeleteMessage, props: {} },
      { id: "delete", type: Widget.DeleteActions, props: {} },
    ],
    {
      detents: [0.45, 0.8],
      backgroundColor: "#F4E5E8",
      listProps: { estimatedItemSize: 110 },
    },
  );
}
