import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { PropsWithChildren } from "react";
import { EnvironmentContext } from "../../utils";
/**
 * Installs native safe-area and keyboard providers for a surface tree.
 *
 * @param props - Children requiring the Widgeton native environment.
 * @returns Providers marked by context so nested surfaces reuse them.
 * @internal
 */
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
