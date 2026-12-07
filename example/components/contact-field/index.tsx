import { useRef, type ReactElement } from "react";
import { Text, TextInput, View } from "react-native";
import { useSurface, useWidgetTarget } from "widgeton";
import type { ContactFieldWidget, InputInstance, Widgets } from "../../types";
import { contactId, contactLabels, submitContact, useForm } from "../../utils";
import { colors, styles } from "../../theme/utils";
export function ContactField({
  field,
  next,
}: ContactFieldWidget["props"]): ReactElement {
  const target = useRef<InputInstance>(null);
  useWidgetTarget(contactId(field), target);
  const layout = useSurface<Widgets>();
  const { contact } = useForm();
  const multiline = field === "message" || field === "resolution";
  const error = contact.errors[field];
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{contactLabels[field]}</Text>
      <TextInput
        ref={target}
        accessibilityLabel={contactLabels[field]}
        value={contact.values[field]}
        onChangeText={(value) => contact.change(field, value)}
        placeholder={
          field === "email" ? "you@example.com" : contactLabels[field]
        }
        placeholderTextColor={colors.muted}
        autoCapitalize={field === "email" ? "none" : "sentences"}
        keyboardType={field === "email" ? "email-address" : "default"}
        autoComplete={
          field === "email" ? "email" : field === "name" ? "name" : "off"
        }
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        returnKeyType={multiline ? "default" : next ? "next" : "done"}
        onSubmitEditing={
          multiline
            ? undefined
            : () =>
                void (
                  next
                    ? layout.focus(contactId(next))
                    : submitContact(layout, contact)
                ).catch(() => target.current?.focus())
        }
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.invalid,
        ]}
      />
      {error ? (
        <Text
          role="alert"
          style={styles.error}
          onLayout={() => layout.assureFocusedInputVisible()}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
