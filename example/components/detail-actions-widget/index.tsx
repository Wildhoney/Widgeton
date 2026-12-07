import type { AppWidgets } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import { useCurrentTask } from "../../hooks/utils";
import { openEditor, openDelete } from "../../dialog/utils";
import { styles } from "../../theme/utils";
export function DetailActionsWidget() {
  const task = useCurrentTask();
  const store = useTasks();
  const layout = useLayout<AppWidgets>();
  if (!task) return null;
  const edit = () => {
    store.setDraft(task);
    void openEditor(layout, "Edit task").catch(() =>
      store.setMessage("The editor could not open. Try again."),
    );
  };
  const remove = () => {
    store.setDeleting(task);
    void openDelete(layout).catch(() =>
      store.setMessage("The dialog could not open. Try again."),
    );
  };
  return (
    <View style={styles.bottomBar}>
      <Pressable
        role="button"
        onPress={edit}
        style={[styles.saveButton, styles.bottomPrimary]}
      >
        <Text style={styles.saveText}>Edit task</Text>
      </Pressable>
      <Pressable role="button" onPress={remove} style={styles.textButton}>
        <Text style={styles.deleteText}>Delete task</Text>
      </Pressable>
    </View>
  );
}
