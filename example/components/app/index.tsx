import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { Keyboard, StatusBar } from "react-native";
import { Layout, Mode, useHandler } from "widgeton";
import type { Errors, Field, FormMode, Values, Widgets } from "../../types";
import { emptyValues, fields, FormContext, forms, validate } from "../../utils";
import { render } from "../../registry/utils";
import { colors, styles } from "../../theme/utils";
import { FormActions } from "../form-actions";
export function App(): ReactElement {
  const handler = useHandler<Widgets>();
  const [mode, setMode] = useState<FormMode>("signin");
  const [layoutMode, setLayoutMode] = useState(Mode.Scroll);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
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
        switchMode(next) {
          Keyboard.dismiss();
          setErrors({});
          setMessage("");
          setMode(next);
        },
      }}
    >
      <StatusBar barStyle="dark-content" />
      <Layout<Widgets>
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
      />
    </FormContext.Provider>
  );
}
