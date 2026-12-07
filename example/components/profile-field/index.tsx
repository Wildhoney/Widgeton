import { useRef } from "react";
import { Text, TextInput, View } from "react-native";
import { useLayout, useWidgetTarget } from "widgeton";
import type { InputInstance, ProfileFieldWidget, Widgets } from "../../types";
import { useOnboarding } from "../../onboarding/utils";
import { colors, styles } from "../../theme/utils";
const labels = {
  name: "Full name",
  email: "Email address",
  phone: "Phone number (optional)",
  bio: "A little about you (optional)",
};
const placeholders = {
  name: "Alex Morgan",
  email: "alex@example.com",
  phone: "+44 7700 900123",
  bio: "What do you like making time for?",
};
const next = { name: "email", email: "phone", phone: "bio", bio: undefined };
export function ProfileField({ field }: ProfileFieldWidget["props"]) {
  const input = useRef<InputInstance>(null);
  useWidgetTarget(field, input);
  const layout = useLayout<Widgets>();
  const store = useOnboarding();
  const error = store.errors[field];
  return (
    <View style={[styles.fieldSection, { paddingTop: 22 }]}>
      <Text style={styles.fieldLabel}>{labels[field]}</Text>
      <TextInput
        ref={input}
        accessibilityLabel={labels[field]}
        placeholder={placeholders[field]}
        placeholderTextColor={colors.muted}
        value={store.profile[field]}
        onChangeText={(value) => store.setField(field, value)}
        autoCapitalize={field === "email" ? "none" : "sentences"}
        autoCorrect={field !== "email"}
        keyboardType={
          field === "email"
            ? "email-address"
            : field === "phone"
              ? "phone-pad"
              : "default"
        }
        autoComplete={
          field === "name"
            ? "name"
            : field === "email"
              ? "email"
              : field === "phone"
                ? "tel"
                : "off"
        }
        multiline={field === "bio"}
        maxLength={field === "bio" ? 360 : 100}
        returnKeyType={field === "bio" ? "default" : "next"}
        onSubmitEditing={() => {
          const id = next[field];
          if (id) void layout.focus(id).catch(() => input.current?.blur());
        }}
        style={[
          styles.input,
          field === "bio" && styles.notesInput,
          error && styles.inputError,
        ]}
        textAlignVertical={field === "bio" ? "top" : "center"}
      />
      {error && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.deleteText}
          onLayout={() => layout.assureFocusedInputVisible()}
        >
          {error}
        </Text>
      )}
      {field === "bio" && (
        <Text style={styles.caption}>{store.profile.bio.length} / 360</Text>
      )}
    </View>
  );
}
