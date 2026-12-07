import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useOnboarding } from "../../onboarding/utils";
import { styles } from "../../theme/utils";
export function ReviewWidget() {
  const store = useOnboarding();
  const layout = useLayout();
  return (
    <View
      style={[
        styles.fieldSection,
        { backgroundColor: "#E3EAF6", paddingTop: 24 },
      ]}
    >
      <Text style={styles.sectionTitle}>
        {store.profile.name || "Your profile"}
      </Text>
      <Text style={styles.confirmText}>{store.profile.email}</Text>
      {store.profile.phone ? (
        <Text style={styles.fieldHint}>{store.profile.phone}</Text>
      ) : null}
      {store.profile.bio ? (
        <Text style={[styles.confirmText, { marginTop: 16 }]}>
          {store.profile.bio}
        </Text>
      ) : null}
      <Text style={[styles.fieldLabel, { marginTop: 24 }]}>Your interests</Text>
      <Text style={styles.fieldHint}>
        {store.interests.join(", ") || "Nothing selected yet"}
      </Text>
      <Text style={styles.caption}>
        Reminders {store.reminders ? "on" : "off"} · Inspiration{" "}
        {store.newsletter ? "on" : "off"}
      </Text>
      <Pressable
        role="button"
        style={styles.textButton}
        onPress={() => layout.navigate("profile")}
      >
        <Text style={styles.closeText}>Edit profile</Text>
      </Pressable>
      <Pressable
        role="button"
        style={styles.textButton}
        onPress={() => layout.navigate("preferences")}
      >
        <Text style={styles.closeText}>Edit preferences</Text>
      </Pressable>
      {store.completed && (
        <Text accessibilityRole="alert" style={styles.fieldHint}>
          Profile complete. Nothing has been sent or stored outside this demo.
        </Text>
      )}
      {store.completed && (
        <Pressable
          role="button"
          style={styles.textButton}
          onPress={() => {
            store.reset();
            layout.navigate("profile");
          }}
        >
          <Text style={styles.closeText}>Start again</Text>
        </Pressable>
      )}
    </View>
  );
}
