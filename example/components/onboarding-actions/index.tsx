import { useState } from "react";
import { Keyboard, Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import type { OnboardingActionsWidget, Widgets } from "../../types";
import { useOnboarding, validateProfile } from "../../onboarding/utils";
import { styles } from "../../theme/utils";
export function OnboardingActions({ step }: OnboardingActionsWidget["props"]) {
  const layout = useLayout<Widgets>();
  const store = useOnboarding();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const proceed = async () => {
    if (pending) return;
    setPending(true);
    try {
      if (step === "profile" || step === "review") {
        const errors = validateProfile(store.profile);
        store.setErrors(errors);
        const id = errors.name ? "name" : errors.email ? "email" : undefined;
        if (id) {
          if (step === "profile") await layout.focus(id);
          else layout.navigate("profile");
          return;
        }
      }
      Keyboard.dismiss();
      if (step === "review") store.finish();
      layout.navigate(
        step === "profile"
          ? "preferences"
          : step === "preferences"
            ? "review"
            : "complete",
      );
    } catch {
      setError("Check the fields above and try again.");
    } finally {
      setPending(false);
    }
  };
  return (
    <View style={styles.saveArea}>
      {error ? (
        <Text accessibilityRole="alert" style={styles.deleteText}>
          {error}
        </Text>
      ) : null}
      <Pressable
        role="button"
        disabled={pending}
        accessibilityState={{ disabled: pending }}
        style={[styles.saveButton, pending && styles.saveDisabled]}
        onPress={() => void proceed()}
      >
        <Text style={styles.saveText}>
          {step === "review" ? "Finish setup" : "Continue"}
        </Text>
      </Pressable>
    </View>
  );
}
