import { useState, type ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { ContactType as Type } from "../../types";
import { useForm } from "../../utils";
import { styles } from "../../theme/utils";
export function ContactType(): ReactElement {
  const { contact } = useForm();
  const [error, setError] = useState("");
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Type</Text>
      <View style={styles.tabs}>
        {([Type.Enquiry, Type.Complaint] as const).map((type) => (
          <Pressable
            key={type}
            role="tab"
            accessibilityState={{ selected: contact.type === type }}
            style={[styles.tab, contact.type === type && styles.activeTab]}
            onPress={() =>
              void contact
                .switchType(type)
                .catch(() => setError("Could not change the form."))
            }
          >
            <Text
              style={[
                styles.tabText,
                contact.type === type && styles.activeTabText,
              ]}
            >
              {Type[type]}
            </Text>
          </Pressable>
        ))}
      </View>
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
