import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { useState } from "react";
import { Id } from "../../types";
import { useForm } from "../../utils";
import { styles } from "../../theme/utils";
export function ContactLink(): ReactElement {
  const form = useForm();
  const [error, setError] = useState("");
  return (
    <View style={styles.termsLink}>
      <Pressable
        role="button"
        style={styles.termsButton}
        onPress={() =>
          void form
            .openDialog(Id.Contact)
            .catch(() =>
              setError("Could not open the contact form. Try again."),
            )
        }
      >
        <Text style={styles.linkText}>Contact us</Text>
      </Pressable>
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
