import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import type { DemoLinkProps } from "../../types";
import { styles } from "../../theme/utils";
export function DemoLink({
  title,
  description,
  destination,
  color = "#E3EAF6",
}: DemoLinkProps) {
  const layout = useLayout();
  return (
    <Pressable
      role="button"
      accessibilityLabel={title}
      onPress={() => layout.navigate(destination)}
      style={[styles.demoLink, { backgroundColor: color }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={[styles.fieldHint, { marginTop: 8, marginBottom: 0 }]}>
          {description}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}
