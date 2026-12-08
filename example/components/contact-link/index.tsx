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
    <View style={styles.contactAction}>
      <Pressable
        role="button"
        style={({ pressed }) => [
          styles.secondaryButton,
          pressed && styles.pressedButton,
        ]}
        onPress={() =>
          void form
            .openDialog(Id.Contact)
            .catch(() =>
              setError("Could not open the contact form. Try again."),
            )
        }
      >
        <Text style={styles.secondaryButtonText}>Contact us</Text>
      </Pressable>
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
