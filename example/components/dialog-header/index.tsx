import type { ReactElement } from "react";
import { useState } from "react";
import type { DialogHeaderWidget } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useSurface } from "widgeton";
import { styles } from "../../theme/utils";
export function DialogHeader({
  title,
  subtitle,
}: DialogHeaderWidget["props"]): ReactElement {
  const layout = useSurface();
  const [error, setError] = useState("");
  return (
    <View style={styles.termsHeader}>
      <View style={styles.headingRow}>
        <Text style={styles.sheetTitle}>{title}</Text>
        <Pressable
          role="button"
          accessibilityLabel="Close drawer"
          onPress={() =>
            void layout.dialog
              .close()
              .catch(() => setError("Could not close the drawer."))
          }
        >
          <Text style={styles.linkText}>Close</Text>
        </Pressable>
      </View>
      <Text style={styles.caption}>{subtitle}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
