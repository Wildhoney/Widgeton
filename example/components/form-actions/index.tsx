import type { ReactElement } from "react";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useForm } from "../../utils";
import { styles } from "../../theme/utils";
import { ContactLink } from "../contact-link";
export function FormActions(): ReactElement {
  const form = useForm();
  const [error, setError] = useState("");
  return (
    <View style={[styles.actions, styles.formActions]}>
      {form.message ? (
        <Text role="alert" style={styles.message}>
          {form.message}
        </Text>
      ) : null}
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <ContactLink />
      <Pressable
        role="button"
        accessibilityLabel={
          form.mode === "signin" ? "Submit sign in" : "Submit registration"
        }
        onPress={() => {
          setError("");
          void form
            .submit()
            .catch(() =>
              setError("Check the highlighted fields and try again."),
            );
        }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>
          {form.mode === "signin" ? "Sign in" : "Register"}
        </Text>
      </Pressable>
    </View>
  );
}
