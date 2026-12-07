import type { Widgets } from "../../types";
import { Pressable, Text, View } from "react-native";
import { useLayout } from "widgeton";
import { useTasks } from "../../store/utils";
import { styles } from "../../theme/utils";
export function WelcomeWidget() {
  const store = useTasks();
  const layout = useLayout<Widgets>();
  const quickAdd = () => {
    void layout
      .focus("quick-add", { position: "center" })
      .catch(() =>
        store.setMessage("The quick-add field could not be reached."),
      );
  };
  return (
    <View style={styles.welcome}>
      <View style={styles.brandRow}>
        <View style={styles.mark}>
          <View style={styles.markSquare} />
          <View style={styles.markSquare} />
          <View style={styles.markSquare} />
          <View style={styles.markSquareSoft} />
        </View>
        <Text style={styles.brand}>Widgeton</Text>
        <Pressable
          role="button"
          accessibilityLabel="Back to examples"
          style={[styles.textButton, { marginLeft: "auto" }]}
          onPress={() => layout.navigate("examples")}
        >
          <Text style={styles.closeText}>Examples</Text>
        </Pressable>
      </View>
      <Text style={styles.headline}>Small plans.{"\n"}Real progress.</Text>
      <View style={styles.welcomeBottom}>
        <Text style={styles.date} accessibilityLiveRegion="polite">
          {store.message || "Make room for what matters."}
        </Text>
        <Pressable
          role="button"
          disabled={!store.loaded}
          onPress={quickAdd}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>Quick add</Text>
        </Pressable>
      </View>
    </View>
  );
}
