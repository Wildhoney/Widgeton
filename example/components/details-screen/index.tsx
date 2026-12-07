import { useRef } from "react";
import { View } from "react-native";
import { Layout, Mode, type Handlers } from "widgeton";
import type { Widgets } from "../../types";
import { styles } from "../../theme/utils";
import { pageWidgets, render } from "../../registry/utils";
const widgets = [
  pageWidgets.back,
  pageWidgets.detail,
  pageWidgets.notes,
  pageWidgets.detailActions,
] as const satisfies readonly Widgets[];
export function DetailsScreen() {
  const handler = useRef<Handlers<Widgets>>(null);
  return (
    <View style={styles.screen}>
      <Layout<Widgets>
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
