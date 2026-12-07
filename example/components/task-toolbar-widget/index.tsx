import { Pressable, Text, View } from "react-native";
import { useTasks } from "../../store/utils";
import { styles } from "../../theme/utils";
export function TaskToolbarWidget() {
  const store = useTasks();
  return (
    <View style={styles.toolbar}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Your tasks</Text>
        <Text style={styles.count}>{store.tasks.length} total</Text>
      </View>
      <View style={styles.filterRow}>
        {(["all", "open", "done"] as const).map((filter) => (
          <Pressable
            key={filter}
            role="tab"
            accessibilityState={{ selected: filter === store.filter }}
            onPress={() => store.setFilter(filter)}
            style={[
              styles.filter,
              filter === store.filter && styles.filterSelected,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === store.filter && styles.filterTextSelected,
              ]}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
