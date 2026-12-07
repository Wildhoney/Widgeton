import { Pressable, Text } from "react-native";
import type { InterestWidget as InterestItem } from "../../types";
import { useOnboarding } from "../../onboarding/utils";
import { styles } from "../../theme/utils";
export function InterestWidget({ label }: InterestItem["props"]) {
  const store = useOnboarding();
  const selected = store.interests.includes(label);
  return (
    <Pressable
      role="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={() => store.toggleInterest(label)}
      style={[styles.interest, selected && { backgroundColor: "#D4E7DC" }]}
    >
      <Text style={styles.taskText}>{label}</Text>
      <Text style={styles.closeText}>{selected ? "✓" : "+"}</Text>
    </Pressable>
  );
}
