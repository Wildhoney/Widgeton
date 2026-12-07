import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { useLayout } from "widgeton";
import type { Widgets } from "../../types";
import { openInterests, useOnboarding } from "../../onboarding/utils";
import { colors, styles } from "../../theme/utils";
export function PreferencesWidget() {
  const store = useOnboarding();
  const layout = useLayout<Widgets>();
  const [error, setError] = useState("");
  return (
    <View
      style={[
        styles.fieldSection,
        { backgroundColor: "#EEE3F6", paddingTop: 24 },
      ]}
    >
      <Text style={styles.sectionTitle}>What are you into?</Text>
      <Text style={[styles.fieldHint, { marginTop: 12 }]}>
        {store.interests.length
          ? store.interests.join(", ")
          : "Pick a few interests. You can change them later."}
      </Text>
      <Pressable
        role="button"
        style={styles.saveButton}
        onPress={() =>
          void openInterests(layout).catch(() =>
            setError("The interest picker could not open. Try again."),
          )
        }
      >
        <Text style={styles.saveText}>Choose interests</Text>
      </Pressable>
      <View style={styles.preferenceRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.fieldLabel}>Gentle reminders</Text>
          <Text style={styles.caption}>
            Keep a little space for your plans.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Gentle reminders"
          value={store.reminders}
          onValueChange={store.setReminders}
          trackColor={{ true: colors.teal }}
        />
      </View>
      <View style={styles.preferenceRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.fieldLabel}>Occasional inspiration</Text>
          <Text style={styles.caption}>
            Ideas for making time for yourself.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Occasional inspiration"
          value={store.newsletter}
          onValueChange={store.setNewsletter}
          trackColor={{ true: colors.teal }}
        />
      </View>
      <Text style={styles.caption}>
        These are demo preferences. No notifications or emails are sent.
      </Text>
      {error ? (
        <Text accessibilityRole="alert" style={styles.deleteText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
