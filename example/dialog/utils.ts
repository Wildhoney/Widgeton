import type { Handlers } from "widgeton";
import { Widget, type Widgets } from "../types";
import { colors } from "../theme/utils";
export function openEditor(layout: Handlers<Widgets>, title: string) {
  const widgets = [
    { id: "header", type: Widget.DialogHeader, props: { title } },
    { id: "title", type: Widget.TitleInput, props: {} },
    { id: "notes", type: Widget.NotesInput, props: {} },
    { id: "save", type: Widget.FormActions, props: {} },
  ] as const satisfies readonly Widgets[];
  return layout.dialog.open(widgets, {
    detents: [0.65, 1],
    style: { backgroundColor: colors.paper },
    listProps: { estimatedItemSize: 160, keyboardShouldPersistTaps: "handled" },
  });
}
export function openDelete(layout: Handlers<Widgets>) {
  return layout.dialog.open(
    [
      {
        id: "header",
        type: Widget.DialogHeader,
        props: { title: "Delete this task?" },
      },
      { id: "confirmation", type: Widget.DeleteMessage, props: {} },
      { id: "delete", type: Widget.DeleteActions, props: {} },
    ] as const satisfies readonly Widgets[],
    {
      detents: [0.45, 0.8],
      style: { backgroundColor: "#F4E5E8" },
      listProps: { estimatedItemSize: 110 },
    },
  );
}
