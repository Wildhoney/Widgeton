import { useState, type ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { useSurface } from "widgeton";
import type { Widgets } from "../../types";
import { submitContact, useForm } from "../../utils";
import { styles } from "../../theme/utils";
export function ContactActions(): ReactElement {
  const layout = useSurface<Widgets>();
  const { contact } = useForm();
  const [error, setError] = useState("");
  return (
    <View style={styles.actions}>
      {contact.message ? (
        <Text role="alert" style={styles.message}>
          {contact.message}
        </Text>
      ) : null}
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <Pressable
        role="button"
        accessibilityLabel="Send message"
        style={styles.button}
        onPress={() =>
          void submitContact(layout, contact).catch(() =>
            setError("Check the highlighted fields and try again."),
          )
        }
      >
        <Text style={styles.buttonText}>Send message</Text>
      </Pressable>
    </View>
  );
}
