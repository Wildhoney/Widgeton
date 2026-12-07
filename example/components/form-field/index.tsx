import type { ReactElement } from "react";
import { useRef } from "react";
import { Text, TextInput, View } from "react-native";
import { useSurface, useWidgetTarget } from "widgeton";
import type { FieldWidget, InputInstance, Widgets } from "../../types";
import { labels, useForm } from "../../utils";
import { colors, styles } from "../../theme/utils";
export function FormField({ field, next }: FieldWidget["props"]): ReactElement {
  const target = useRef<InputInstance>(null);
  useWidgetTarget(field, target);
  const layout = useSurface<Widgets>();
  const form = useForm();
  const password = field === "password" || field === "confirm";
  const error = form.errors[field];
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{labels[field]}</Text>
      <TextInput
        ref={target}
        accessibilityLabel={labels[field]}
        value={form.values[field]}
        onChangeText={(value) => form.change(field, value)}
        placeholder={
          field === "email"
            ? "you@example.com"
            : password
              ? "Enter your password"
              : labels[field]
        }
        placeholderTextColor={colors.muted}
        secureTextEntry={password}
        autoCorrect={!password && field !== "email"}
        autoCapitalize={
          password || field === "email"
            ? "none"
            : field === "postcode"
              ? "characters"
              : "words"
        }
        keyboardType={
          field === "email"
            ? "email-address"
            : field === "phone"
              ? "phone-pad"
              : "default"
        }
        autoComplete={
          field === "email"
            ? "email"
            : field === "name"
              ? "name"
              : field === "phone"
                ? "tel"
                : password
                  ? form.mode === "register"
                    ? "new-password"
                    : "current-password"
                  : field === "address"
                    ? "street-address"
                    : field === "city"
                      ? "off"
                      : "postal-code"
        }
        returnKeyType={next ? "next" : "done"}
        onSubmitEditing={() =>
          void (next ? layout.focus(next) : form.submit()).catch(() =>
            target.current?.focus(),
          )
        }
        style={[styles.input, error && styles.invalid]}
      />
      {error && (
        <Text
          role="alert"
          style={styles.error}
          onLayout={() => layout.assureFocusedInputVisible()}
        >
          {error}
        </Text>
      )}
    </View>
  );
}
