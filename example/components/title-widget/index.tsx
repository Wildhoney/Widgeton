import type { AppWidgets } from "../../types";
import type { InputInstance } from "../../types";
import { useRef } from "react";
import { Text, TextInput, View } from "react-native";
import { useLayout, useWidgetTarget } from "widgeton";
import { useTasks } from "../../store/utils";
import { styles, colors } from "../../theme/utils";
export function TitleWidget() {
  const target = useRef<InputInstance>(null);
  const layout = useLayout<AppWidgets>();
  const { draft, setDraft } = useTasks();
  useWidgetTarget("title", target);
  return (
    <View style={styles.fieldSection}>
      <Text style={styles.fieldLabel}>What would you like to do?</Text>
      <TextInput
        ref={target}
        accessibilityLabel="Task title"
        placeholder="Give it a name"
        placeholderTextColor={colors.muted}
        value={draft.title}
        onChangeText={(title) => setDraft({ ...draft, title })}
        maxLength={80}
        style={styles.input}
      />
      {!draft.title.trim() && (
        <Text
          onLayout={() => layout.assureFocusedInputVisible()}
          style={styles.deleteText}
        >
          A title is required before saving.
        </Text>
      )}
    </View>
  );
}
