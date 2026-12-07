import type { AppWidgets } from "../../types";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import { styles } from "../../theme/utils";
export function DeleteActions() {
  const store = useTasks();
  const layout = useLayout<AppWidgets>();
  const [pending, setPending] = useState(false);
  const remove = async () => {
    if (!store.deleting || pending) return;
    setPending(true);
    store.remove(store.deleting.id);
    try {
      await layout.dialog.close();
      layout.goBack();
    } catch {
      store.setMessage("Task deleted. The dialog could not close.");
    } finally {
      setPending(false);
    }
  };
  return (
    <View style={styles.saveArea}>
      <Pressable
        role="button"
        disabled={pending}
        onPress={() => void remove()}
        style={[styles.saveButton, styles.destructiveButton]}
      >
        <Text style={styles.saveText}>
          {pending ? "Deleting…" : "Delete task"}
        </Text>
      </Pressable>
    </View>
  );
}
