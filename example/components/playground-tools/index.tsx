import { useState } from "react";
import { Keyboard, Pressable, Text, View } from "react-native";
import { useLayout, type ScrollPosition } from "widgeton";
import type { PlaygroundProps, Widgets } from "../../types";
import { styles } from "../../theme/utils";
export function PlaygroundTools({
  long,
  toggle,
  measurements,
}: PlaygroundProps) {
  const layout = useLayout<Widgets>();
  const [error, setError] = useState("");
  const scroll = (position: ScrollPosition) =>
    void layout
      .scroll(long ? "section-5" : "play-input", position)
      .catch(() => setError("The scroll target could not be reached."));
  return (
    <View
      style={[
        styles.fieldSection,
        { backgroundColor: "#EEE3F6", paddingTop: 8, paddingBottom: 12 },
      ]}
    >
      <Text style={[styles.caption, { marginTop: 0 }]}>
        {measurements ??
          (long
            ? "Long content keeps its height and scrolls above the keyboard."
            : "Short content contracts with the keyboard when it fits.")}
      </Text>
      <Pressable
        role="button"
        style={styles.textButton}
        onPress={() => {
          Keyboard.dismiss();
          toggle();
        }}
      >
        <Text style={styles.closeText}>
          {long ? "Use short content" : "Use long content"}
        </Text>
      </Pressable>
      <View style={styles.demoControls}>
        {long && (
          <Text style={styles.caption}>Align the “Scroll target” widget:</Text>
        )}
        {(["top", "center", "bottom", 100] as const).map((position) => (
          <Pressable
            key={position}
            role="button"
            accessibilityLabel={`Scroll ${position}`}
            style={styles.demoControl}
            onPress={() => scroll(position)}
          >
            <Text style={styles.filterText}>
              {position === 100 ? "100px" : position}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.demoControls}>
        <Pressable
          role="button"
          style={styles.textButton}
          onPress={() =>
            void layout
              .focus("play-input")
              .catch(() => setError("Could not focus the field."))
          }
        >
          <Text style={styles.closeText}>Focus field</Text>
        </Pressable>
        <Pressable
          role="button"
          style={styles.textButton}
          onPress={() => {
            Keyboard.dismiss();
            void layout
              .reveal("play-input", { position: 100 })
              .catch(() => setError("Could not reveal the field."));
          }}
        >
          <Text style={styles.closeText}>Reveal field</Text>
        </Pressable>
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.deleteText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
