import type { ReactElement } from "react";
import { Text, View } from "react-native";
import type { TermsSectionWidget } from "../../types";
import { styles } from "../../theme/utils";
export function TermsSection({
  title,
  body,
}: TermsSectionWidget["props"]): ReactElement {
  return (
    <View style={styles.termsSection}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}
