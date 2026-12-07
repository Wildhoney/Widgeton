import type { AppWidgets } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { styles } from "../../theme/utils";
export function DetailHeaderWidget() {
  const layout = useLayout<AppWidgets>();
  return (
    <View style={styles.detailHeader}>
      <Pressable
        role="button"
        accessibilityLabel="Back to tasks"
        onPress={layout.goBack}
        style={styles.textButton}
      >
        <Text style={styles.closeText}>‹ Your tasks</Text>
      </Pressable>
      <Text style={styles.edition}>Task details</Text>
    </View>
  );
}
