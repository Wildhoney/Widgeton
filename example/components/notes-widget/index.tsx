import { Text, TextInput, View } from "react-native";
import { useTasks } from "../../store/utils";
import { styles, colors } from "../../theme/utils";
export function NotesWidget() {
  const { draft, setDraft } = useTasks();
  return (
    <View style={styles.fieldSection}>
      <Text style={styles.fieldLabel}>Anything to remember?</Text>
      <Text style={styles.fieldHint}>
        Keep the details you’ll want to come back to.
      </Text>
      <TextInput
        accessibilityLabel="Task notes"
        placeholder="Leave yourself a note…"
        placeholderTextColor={colors.muted}
        value={draft.notes}
        onChangeText={(notes) => setDraft({ ...draft, notes })}
        multiline
        maxLength={360}
        style={[styles.input, styles.notesInput]}
        textAlignVertical="top"
      />
      <Text style={styles.caption}>{draft.notes.length} / 360</Text>
    </View>
  );
}
