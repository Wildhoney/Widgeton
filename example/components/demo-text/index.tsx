import { Text, View } from "react-native";
import type { DemoTextWidget } from "../../types";
import { styles } from "../../theme/utils";
export function DemoText({ title, body, color }: DemoTextWidget["props"]) {
  return (
    <View
      style={[
        styles.fieldSection,
        { backgroundColor: color, paddingVertical: 30 },
      ]}
    >
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={[styles.confirmText, { fontSize: 16, marginTop: 12 }]}>
        {body}
      </Text>
    </View>
  );
}
