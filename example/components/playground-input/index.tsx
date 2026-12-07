import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Mode, useLayout, useWidgetTarget } from "widgeton";
import type { InputInstance, PlaygroundProps } from "../../types";
import { colors, styles } from "../../theme/utils";
export function PlaygroundInput({ mode, setMode, long }: PlaygroundProps) {
  const input = useRef<InputInstance>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const layout = useLayout();
  useWidgetTarget("play-input", input);
  return (
    <View
      style={[
        styles.fieldSection,
        { paddingTop: 12, paddingBottom: 12, backgroundColor: "#E2EEDC" },
      ]}
    >
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Layout playground</Text>
        <Pressable
          role="button"
          style={styles.textButton}
          onPress={() => layout.goBack()}
        >
          <Text style={styles.closeText}>Back</Text>
        </Pressable>
      </View>
      <View style={[styles.filterRow, { marginTop: 6, marginBottom: 12 }]}>
        {[Mode.None, Mode.Scroll, Mode.Offset].map((option) => (
          <Pressable
            key={option}
            role="radio"
            accessibilityLabel={`Mode ${Mode[option]}`}
            accessibilityState={{ selected: mode === option }}
            onPress={() => setMode(option)}
            style={[styles.filter, mode === option && styles.filterSelected]}
          >
            <Text
              style={[
                styles.filterText,
                mode === option && styles.filterTextSelected,
              ]}
            >
              {Mode[option]}
            </Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        ref={input}
        accessibilityLabel="Playground field"
        placeholder="Open the keyboard…"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={setValue}
        style={styles.input}
      />
      {long && (
        <Pressable
          role="button"
          style={styles.textButton}
          onPress={() =>
            void layout
              .scroll("play-end", "bottom")
              .catch(() => setError("Could not reach the scroll controls."))
          }
        >
          <Text style={styles.closeText}>Jump to scroll controls</Text>
        </Pressable>
      )}
      {error ? <Text style={styles.deleteText}>{error}</Text> : null}
    </View>
  );
}
