import type { ReactElement } from "react";
import { Dialog } from "widgeton";
import { Id, type DialogComponentProps } from "../../types";
import { settings, useForm } from "../../utils";
import { render } from "../../registry/utils";
import { colors } from "../../theme/utils";
export function SettingsDialog({
  handler,
}: DialogComponentProps): ReactElement {
  const { layoutMode } = useForm();
  return (
    <Dialog
      id={Id.Settings}
      handler={handler}
      widgets={settings}
      render={render}
      mode={layoutMode}
      offset={16}
      detents={[0.5, 0.85]}
      testID="settings-list"
      estimatedItemSize={90}
      style={{ backgroundColor: colors.background }}
    />
  );
}
