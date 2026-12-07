import { Text, View } from "react-native";
import { useTasks } from "../../store/utils";
import { styles } from "../../theme/utils";
export function DeleteWidget() {
  const task = useTasks().deleting;
  return (
    <View style={styles.fieldSection}>
      <Text style={styles.confirmText}>
        “{task?.title}” will be removed from your task book.
      </Text>
      <Text style={styles.caption}>This can’t be undone.</Text>
    </View>
  );
}
