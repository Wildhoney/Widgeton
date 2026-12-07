import type { ReactElement } from "react";
import { Dialog } from "widgeton";
import { Id, type DialogComponentProps } from "../../types";
import { contacts, useForm } from "../../utils";
import { render } from "../../registry/utils";
import { colors, styles } from "../../theme/utils";
import { ContactActions } from "../contact-actions";
export function ContactDialog({ handler }: DialogComponentProps): ReactElement {
  const { contact, layoutMode } = useForm();
  return (
    <Dialog
      id={Id.Contact}
      handler={handler}
      widgets={contacts[contact.type]}
      render={render}
      mode={layoutMode}
      offset={16}
      detents={[0.6, 1]}
      testID="contact-list"
      estimatedItemSize={90}
      contentContainerStyle={styles.content}
      ListFooterComponent={ContactActions}
      ListFooterComponentStyle={styles.footer}
      keyboardShouldPersistTaps="handled"
      maintainVisibleContentPosition={false}
      style={{ backgroundColor: colors.background }}
    />
  );
}
