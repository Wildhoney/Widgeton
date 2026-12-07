import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { useState } from "react";
import { useLayout } from "widgeton";
import type { Widgets } from "../../types";
import { terms } from "../../utils";
import { colors, styles } from "../../theme/utils";
export function TermsLink(): ReactElement {
  const layout = useLayout<Widgets>();
  const [error, setError] = useState("");
  return (
    <View style={styles.termsLink}>
      <Pressable
        role="button"
        style={styles.termsButton}
        onPress={() =>
          void layout.dialog
            .open(terms, {
              detents: [0.6, 1],
              offset: 16,
              style: { backgroundColor: colors.background },
              listProps: { testID: "terms-list", estimatedItemSize: 120 },
            })
            .catch(() => setError("Could not open the terms. Try again."))
        }
      >
        <Text style={styles.linkText}>Terms & conditions</Text>
      </Pressable>
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
