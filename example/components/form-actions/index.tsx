import type { AppWidgets } from "../../types";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import { styles } from "../../theme/utils";
export function FormActions() {
  const store = useTasks();
  const layout = useLayout<AppWidgets>();
  const [pending, setPending] = useState(false);
  const disabled = pending;
  const save = async () => {
    if (pending) return;
    const task = store.saveDraft();
    if (!task) {
      store.setMessage("A title is required.");
      await layout
        .focus("title")
        .catch(() => store.setMessage("Enter a title above."));
      return;
    }
    setPending(true);
    try {
      await layout.dialog.close();
      layout.navigate("details", { id: task.id });
    } catch {
      store.setMessage("Task saved. The dialog could not close.");
    } finally {
      setPending(false);
    }
  };
  return (
    <View style={styles.saveArea}>
      <Pressable
        role="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => void save()}
        style={[styles.saveButton, disabled && styles.saveDisabled]}
      >
        <Text style={styles.saveText}>
          {pending
            ? "Saving…"
            : store.draft.id
              ? "Save changes"
              : "Create task"}
        </Text>
      </Pressable>
    </View>
  );
}
