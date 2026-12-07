import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import type { InterestStatusWidget } from "../../types";
import { styles } from "../../theme/utils";
export function InterestStatus({
  visible,
  total,
}: InterestStatusWidget["props"]) {
  const layout = useLayout();
  const [error, setError] = useState("");
  return (
    <View style={[styles.fieldSection, { backgroundColor: "#EEE3F6" }]}>
      <Text accessibilityLiveRegion="polite" style={styles.caption}>
        {visible < total
          ? `${visible} of ${total} interests · scroll for more`
          : `All ${total} interests loaded`}
      </Text>
      <Pressable
        role="button"
        style={styles.textButton}
        onPress={() =>
          void layout.dialog
            .resize(1)
            .catch(() => setError("Could not expand the picker."))
        }
      >
        <Text style={styles.closeText}>Expand picker</Text>
      </Pressable>
      {error ? <Text style={styles.deleteText}>{error}</Text> : null}
    </View>
  );
}
