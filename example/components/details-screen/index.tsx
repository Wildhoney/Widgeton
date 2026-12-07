import { useRef } from "react";
import { View } from "react-native";
import { Layout, Mode, type Handlers } from "widgeton";
import type { AppWidgets } from "../../types";
import { styles } from "../../theme/utils";
import { pageWidgets, render } from "../../registry/utils";
const widgets = [
  pageWidgets.back,
  pageWidgets.detail,
  pageWidgets.notes,
  pageWidgets.detailActions,
] as const satisfies readonly AppWidgets[];
export function DetailsScreen() {
  const handler = useRef<Handlers<AppWidgets>>(null);
  return (
    <View style={styles.screen}>
      <Layout<AppWidgets>
        handler={handler}
        widgets={widgets}
        render={render}
        mode={Mode.Offset}
        estimatedItemSize={180}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}
