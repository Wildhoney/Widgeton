import type { AppWidgets } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import type { DialogHeaderProps } from "../../types";
import { styles } from "../../theme/utils";
export function DialogHeader({ title }: DialogHeaderProps) {
  const layout = useLayout<AppWidgets>();
  const store = useTasks();
  return (
    <View style={styles.sheetHeader}>
      <Text style={styles.sheetTitle}>{title}</Text>
      <Pressable
        role="button"
        accessibilityLabel="Close dialog"
        onPress={() =>
          void layout.dialog
            .close()
            .catch(() => store.setMessage("The dialog could not close."))
        }
        hitSlop={12}
      >
        <Text style={styles.closeText}>Close</Text>
      </Pressable>
    </View>
  );
}
