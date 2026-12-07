import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useWidgetTarget } from "widgeton";
import type { InputInstance, QuickAddProps } from "../../types";
import { useTasks } from "../../store/utils";
import { styles, colors } from "../../theme/utils";
export function QuickAddWidget({ compact = false }: QuickAddProps) {
  const target = useRef<InputInstance>(null);
  useWidgetTarget("quick-add", target);
  const [title, setTitle] = useState("");
  const store = useTasks();
  const add = () => {
    if (!title.trim()) return;
    store.create(title);
    setTitle("");
  };
  return (
    <View style={[styles.scratchpad, compact && { paddingVertical: 12 }]}>
      <Text style={styles.sectionTitle}>One more thought?</Text>
      {!compact && (
        <Text style={styles.fieldHint}>Give it a place on your list.</Text>
      )}
      <TextInput
        ref={target}
        accessibilityLabel="Quick task title"
        placeholder="Something to make time for…"
        placeholderTextColor={colors.muted}
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={add}
        returnKeyType="done"
        style={styles.input}
      />
      <Pressable
        role="button"
        disabled={!title.trim() || !store.loaded}
        onPress={add}
        style={styles.textButton}
      >
        <Text style={styles.closeText}>Add task</Text>
      </Pressable>
      {!compact && (
        <Text style={styles.caption}>
          Saved on this device. Yours to come back to.
        </Text>
      )}
    </View>
  );
}
