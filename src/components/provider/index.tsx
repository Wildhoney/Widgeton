import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { PropsWithChildren } from "react";
import { EnvironmentContext } from "../../utils";
export function SurfaceProvider({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <KeyboardProvider preserveEdgeToEdge>
        <EnvironmentContext.Provider value={true}>
          {children}
        </EnvironmentContext.Provider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
