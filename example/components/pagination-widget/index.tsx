import { Pressable, Text, View } from "react-native";
import type { PaginationProps } from "../../types";
import { styles } from "../../theme/utils";
export function PaginationWidget({
  loaded,
  loading,
  short,
  visible,
  total,
  onToggle,
}: PaginationProps) {
  return (
    <View style={[styles.fieldSection, { backgroundColor: "#EEE3F6" }]}>
      <Text style={styles.caption}>
        {!loaded
          ? "Opening your task book…"
          : short
            ? "Short content · open the keyboard to try resizing"
            : loading
              ? "Loading the next local page…"
              : visible < total
                ? `${visible} of ${total} tasks · scroll for more`
                : `${total} ${total === 1 ? "task" : "tasks"} · all loaded`}
      </Text>
      <Pressable role="button" style={styles.textButton} onPress={onToggle}>
        <Text style={styles.closeText}>
          {short ? "Show full list" : "Try short content + keyboard"}
        </Text>
      </Pressable>
    </View>
  );
}
