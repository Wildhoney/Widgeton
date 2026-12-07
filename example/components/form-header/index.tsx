import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { settings, useForm } from "../../utils";
import { useLayout } from "widgeton";
import type { Widgets } from "../../types";
import { colors } from "../../theme/utils";
import { useState } from "react";
import { styles } from "../../theme/utils";
export function FormHeader(): ReactElement {
  const form = useForm();
  const layout = useLayout<Widgets>();
  const [error, setError] = useState("");
  return (
    <View style={styles.header}>
      <View style={styles.headingRow}>
        <Text style={styles.brand}>Widgeton</Text>
        <Pressable
          role="button"
          accessibilityLabel="Settings"
          style={styles.settingsButton}
          onPress={() =>
            void layout.dialog
              .open(settings, {
                detents: [0.5, 0.85],
                offset: 16,
                style: { backgroundColor: colors.background },
                listProps: { testID: "settings-list", estimatedItemSize: 90 },
              })
              .catch(() => setError("Could not open settings."))
          }
        >
          <Text style={styles.linkText}>Settings</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>
        {form.mode === "signin" ? "Welcome back." : "Create your account."}
      </Text>
      <View style={styles.tabs}>
        {(["signin", "register"] as const).map((mode) => (
          <Pressable
            key={mode}
            role="tab"
            accessibilityState={{ selected: form.mode === mode }}
            onPress={() => form.switchMode(mode)}
            style={[styles.tab, form.mode === mode && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                form.mode === mode && styles.activeTabText,
              ]}
            >
              {mode === "signin" ? "Sign in" : "Register"}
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
