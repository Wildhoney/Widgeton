import type { AppWidgets } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import { openEditor } from "../../dialog/utils";
import { styles } from "../../theme/utils";
export function TaskActions() {
  const store = useTasks();
  const layout = useLayout<AppWidgets>();
  const createTask = () => {
    store.setDraft({ title: "", notes: "" });
    void openEditor(layout, "A new task").catch(() =>
      store.setMessage("The editor could not open. Try again."),
    );
  };
  return (
    <View style={styles.bottomBar}>
      <Pressable
        role="button"
        onPress={() =>
          void layout
            .focus("quick-add")
            .catch(() => store.setMessage("The list could not scroll."))
        }
        style={styles.bottomTab}
      >
        <Text style={styles.bottomTabText}>Quick add</Text>
      </Pressable>
      <Pressable
        role="button"
        disabled={!store.loaded}
        onPress={createTask}
        style={[styles.addButton, styles.bottomPrimary]}
      >
        <Text style={styles.addButtonText}>＋ New task</Text>
      </Pressable>
    </View>
  );
}
