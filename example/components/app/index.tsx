import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "react-native";
import { LayoutProvider } from "widgeton";
import { TaskStore } from "../../store";
import type { Routes } from "../../types";
import { colors } from "../../theme/utils";
import { HomeScreen } from "../home-screen";
import { DetailsScreen } from "../details-screen";
const Stack = createNativeStackNavigator<Routes>();
export function App() {
  return (
    <TaskStore>
      <LayoutProvider>
        <StatusBar barStyle="dark-content" />
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="index" component={HomeScreen} />
            <Stack.Screen name="details" component={DetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </LayoutProvider>
    </TaskStore>
  );
}
