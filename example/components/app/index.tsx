import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { Keyboard, StatusBar } from "react-native";
import { Surface, Mode, useHandler } from "widgeton";
import { ContactType } from "../../types";
import type {
  ContactValues,
  ContactErrors,
  Errors,
  Field,
  FormMode,
  Values,
  Widgets,
} from "../../types";
import {
  emptyContact,
  contactFields,
  validateContact,
  emptyValues,
  fields,
  FormContext,
  forms,
  validate,
} from "../../utils";
import { render } from "../../registry/utils";
import { colors, styles } from "../../theme/utils";
import { ContactDialog } from "../contact-dialog";
import { SettingsDialog } from "../settings-dialog";
import { FormActions } from "../form-actions";
export function App(): ReactElement {
  const handler = useHandler<Widgets>();
  const [mode, setMode] = useState<FormMode>("signin");
  const [layoutMode, setLayoutMode] = useState(Mode.Underlay);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [contactType, setContactType] = useState(ContactType.Enquiry);
  const [contactValues, setContactValues] =
    useState<ContactValues>(emptyContact);
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [contactMessage, setContactMessage] = useState("");
  useEffect(() => {
    void handler.current?.scrollToOffset({ offset: 0, animated: false });
  }, [mode]);
  const change = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage("");
  };
  const submit = async () => {
    const next = validate(values, mode);
    setErrors(next);
    const invalid = fields[mode].find((field) => next[field]);
    if (invalid) {
      await handler.current?.focus(invalid);
      return;
    }
    Keyboard.dismiss();
    setMessage(
      mode === "signin"
        ? "Signed in — demo complete."
        : "Registered — demo complete.",
    );
  };
  return (
    <FormContext.Provider
      value={{
        mode,
        layoutMode,
        setLayoutMode,
        values,
        errors,
        message,
        change,
        submit,
        openDialog: (id) =>
          handler.current?.dialog.open(id) ?? Promise.resolve(),
        contact: {
          type: contactType,
          values: contactValues,
          errors: contactErrors,
          message: contactMessage,
          change(field, value) {
            setContactValues((current) => ({ ...current, [field]: value }));
            setContactErrors((current) => ({ ...current, [field]: undefined }));
            setContactMessage("");
          },
          async switchType(type) {
            Keyboard.dismiss();
            setContactType(type);
            setContactErrors({});
            setContactMessage("");
          },
          submit() {
            const errors = validateContact(contactValues, contactType);
            setContactErrors(errors);
            const invalid = contactFields[contactType].find(
              (field) => errors[field],
            );
            if (!invalid)
              setContactMessage("Message received — demo complete.");
            return invalid;
          },
        },
        switchMode(next) {
          Keyboard.dismiss();
          setErrors({});
          setMessage("");
          setMode(next);
        },
      }}
    >
      <StatusBar barStyle="dark-content" />
      <Surface<Widgets>
        testID="auth-form"
        handler={handler}
        widgets={forms[mode]}
        render={render}
        mode={layoutMode}
        offset={16}
        contentContainerStyle={styles.content}
        ListFooterComponent={FormActions}
        ListFooterComponentStyle={styles.footer}
        maintainVisibleContentPosition={false}
        estimatedItemSize={84}
        keyboardShouldPersistTaps="handled"
        style={{ backgroundColor: colors.background }}
      >
        <ContactDialog handler={handler} />
        <SettingsDialog handler={handler} />
      </Surface>
    </FormContext.Provider>
  );
}
