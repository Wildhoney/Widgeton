import { Pressable, Text, View } from "react-native";
import { useTasks } from "../../store/utils";
import { useCurrentTask } from "../../hooks/utils";
import { styles } from "../../theme/utils";
export function DetailWidget() {
  const task = useCurrentTask();
  const store = useTasks();
  return (
    <View style={styles.detail}>
      <Text style={styles.detailTitle}>{task?.title || "Task removed"}</Text>
      {task && (
        <Pressable
          role="checkbox"
          accessibilityState={{ checked: task.done }}
          onPress={() => store.update(task.id, { done: !task.done })}
          style={[styles.status, task.done && styles.statusDone]}
        >
          <Text style={styles.statusText}>
            {task.done ? "✓ Completed" : "Mark as complete"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
