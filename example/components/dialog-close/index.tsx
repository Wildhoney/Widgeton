import type { ReactElement } from "react";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSurface } from "widgeton";
import { styles } from "../../theme/utils";
export function DialogClose(): ReactElement {
  const layout = useSurface();
  const [error, setError] = useState("");
  return (
    <View style={styles.sheetActions}>
      <Pressable
        role="button"
        style={styles.button}
        onPress={() =>
          void layout.dialog
            .close()
            .catch(() => setError("Could not close the drawer."))
        }
      >
        <Text style={styles.buttonText}>Done</Text>
      </Pressable>
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
