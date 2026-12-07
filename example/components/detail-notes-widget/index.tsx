import { Text, TextInput, View } from "react-native";
import { useTasks } from "../../store/utils";
import { useCurrentTask } from "../../hooks/utils";
import { styles, colors } from "../../theme/utils";
export function DetailNotesWidget() {
  const task = useCurrentTask();
  const store = useTasks();
  if (!task) return null;
  return (
    <View style={styles.fieldSection}>
      <Text style={styles.fieldLabel}>The details</Text>
      <Text style={styles.fieldHint}>
        Edit here, or open the full editor below.
      </Text>
      <TextInput
        accessibilityLabel="Task details notes"
        placeholder="A first step, a place, a person to call…"
        placeholderTextColor={colors.muted}
        multiline
        value={task.notes}
        onChangeText={(notes) => store.update(task.id, { notes })}
        style={[styles.input, styles.notesInput]}
        textAlignVertical="top"
      />
    </View>
  );
}
