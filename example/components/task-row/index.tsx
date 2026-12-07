import type { AppWidgets } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import type { TaskRowProps } from "../../types";
import { styles } from "../../theme/utils";
export function TaskRow({ id }: TaskRowProps) {
  const store = useTasks();
  const layout = useLayout<AppWidgets>();
  const task = store.tasks.find((item) => item.id === id);
  if (!task) return null;
  return (
    <View style={[styles.tasks, { backgroundColor: "#E2EAF7" }]}>
      <View style={styles.taskRow}>
        <Pressable
          role="checkbox"
          accessibilityLabel={`Complete ${task.title}`}
          accessibilityState={{ checked: task.done }}
          onPress={() => store.update(id, { done: !task.done })}
          style={[styles.checkbox, task.done && styles.checkboxDone]}
        >
          <Text style={styles.checkmark}>{task.done ? "✓" : ""}</Text>
        </Pressable>
        <Pressable
          role="button"
          onPress={() => layout.navigate("details", { id })}
          style={styles.taskBody}
        >
          <Text style={[styles.taskText, task.done && styles.taskDone]}>
            {task.title}
          </Text>
          <Text style={styles.taskNote}>
            {task.notes || "Open to add details"}
          </Text>
        </Pressable>
        <Text style={styles.chevron}>›</Text>
      </View>
    </View>
  );
}
