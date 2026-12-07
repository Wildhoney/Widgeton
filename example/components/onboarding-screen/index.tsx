import { useRoute } from "@react-navigation/native";
import { useRef } from "react";
import { Layout, Mode, type Handlers } from "widgeton";
import type { OnboardingStep, Widgets } from "../../types";
import { onboardingPages } from "../../onboarding/utils";
import { render } from "../../registry/utils";
export function OnboardingScreen() {
  const route = useRoute();
  const step = route.name as OnboardingStep;
  const handler = useRef<Handlers<Widgets>>(null);
  return (
    <Layout<Widgets>
      handler={handler}
      widgets={onboardingPages[step]}
      render={render}
      mode={step === "preferences" ? Mode.Offset : Mode.Scroll}
      estimatedItemSize={120}
      keyboardShouldPersistTaps="handled"
    />
  );
}
