import { useRef } from "react";
import { View } from "react-native";
import { Layout, Mode, type LayoutHandle } from "widgeton";
import type { AppWidgets } from "../../types";
import { styles } from "../../theme/utils";
import { pageWidgets, renderWidget } from "../../registry/utils";
const widgets: readonly AppWidgets[] = [
  pageWidgets.back,
  pageWidgets.detail,
  pageWidgets.notes,
  pageWidgets.detailActions,
];
export function DetailsScreen() {
  const handler = useRef<LayoutHandle<AppWidgets>>(null);
  return (
    <View style={styles.screen}>
      <Layout<AppWidgets>
        handler={handler}
        widgets={widgets}
        render={renderWidget}
        mode={Mode.Offset}
        estimatedItemSize={180}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}
