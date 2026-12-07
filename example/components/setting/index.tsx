import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { SettingWidget } from "../../types";
import { useForm } from "../../utils";
import { styles } from "../../theme/utils";
export function Setting({
  mode,
  title,
  description,
}: SettingWidget["props"]): ReactElement {
  const form = useForm();
  const selected = form.layoutMode === mode;
  return (
    <Pressable
      role="radio"
      accessibilityLabel={title}
      accessibilityState={{ checked: selected }}
      onPress={() => form.setLayoutMode(mode)}
      style={styles.setting}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.body}>{description}</Text>
      </View>
      <Text style={styles.linkText}>{selected ? "●" : "○"}</Text>
    </Pressable>
  );
}
