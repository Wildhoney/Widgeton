import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import type { DemoHeaderProps } from "../../types";
import { styles } from "../../theme/utils";
export function DemoHeader({
  title,
  description,
  step,
  back,
}: DemoHeaderProps) {
  const layout = useLayout();
  return (
    <View style={styles.welcome}>
      <View style={styles.brandRow}>
        {back ? (
          <Pressable
            role="button"
            onPress={() => layout.goBack()}
            style={styles.textButton}
          >
            <Text style={styles.closeText}>Back</Text>
          </Pressable>
        ) : (
          <Text style={styles.brand}>Widgeton</Text>
        )}
        <Text style={styles.edition}>
          {step ? `Step ${step} of 3` : "Native examples"}
        </Text>
      </View>
      <Text style={[styles.headline, { marginTop: 16 }]}>{title}</Text>
      <Text style={[styles.confirmText, { fontSize: 16, marginTop: 18 }]}>
        {description}
      </Text>
    </View>
  );
}
