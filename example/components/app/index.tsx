import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "react-native";
import { TaskStore } from "../../store";
import type { Routes } from "../../types";
import { colors } from "../../theme/utils";
import { HomeScreen } from "../home-screen";
import { DetailsScreen } from "../details-screen";
import { ExamplesScreen } from "../examples-screen";
import { OnboardingScreen } from "../onboarding-screen";
import { PlaygroundScreen } from "../playground-screen";
import { OnboardingStore } from "../../onboarding";
const Stack = createNativeStackNavigator<Routes>();
export function App() {
  return (
    <TaskStore>
      <OnboardingStore>
        <StatusBar barStyle="dark-content" />
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="examples" component={ExamplesScreen} />
            <Stack.Screen name="profile" component={OnboardingScreen} />
            <Stack.Screen name="preferences" component={OnboardingScreen} />
            <Stack.Screen name="review" component={OnboardingScreen} />
            <Stack.Screen name="complete" component={OnboardingScreen} />
            <Stack.Screen name="playground" component={PlaygroundScreen} />
            <Stack.Screen name="index" component={HomeScreen} />
            <Stack.Screen name="details" component={DetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </OnboardingStore>
    </TaskStore>
  );
}
