import { createContext, useContext } from "react";
import { Mode } from "widgeton";
import { Widget } from "./types";
import type {
  Errors,
  Field,
  FormMode,
  FormState,
  Values,
  Widgets,
} from "./types";
export const FormContext = createContext<FormState | null>(null);
export function useForm() {
  const form = useContext(FormContext);
  if (!form) throw new Error("Form widgets need the example form context.");
  return form;
}
export const emptyValues: Values = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  address: "",
  city: "",
  postcode: "",
};
export const labels: Record<Field, string> = {
  name: "Full name",
  email: "Email address",
  phone: "Phone number (optional)",
  password: "Password",
  confirm: "Confirm password",
  address: "Street address",
  city: "Town or city",
  postcode: "Postcode",
};
export const fields: Record<FormMode, readonly Field[]> = {
  signin: ["email", "password"],
  register: [
    "name",
    "email",
    "phone",
    "password",
    "confirm",
    "address",
    "city",
    "postcode",
  ],
};
export function validate(values: Values, mode: FormMode): Errors {
  const errors: Errors = {};
  for (const field of fields[mode]) {
    if (field !== "phone" && !values[field].trim())
      errors[field] = `${labels[field]} is required.`;
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  if (mode === "register") {
    if (values.password && values.password.length < 8)
      errors.password = "Use at least 8 characters.";
    if (values.confirm && values.confirm !== values.password)
      errors.confirm = "Passwords must match.";
  }
  return errors;
}
function formWidgets(mode: FormMode): readonly Widgets[] {
  const names = fields[mode];
  return [
    { id: "header", type: Widget.Header, props: {} },
    ...names.map((field, index) => ({
      id: field,
      type: Widget.Field as const,
      props: { field, next: names[index + 1] },
    })),
    { id: "terms", type: Widget.TermsLink, props: {} },
    { id: "actions", type: Widget.Actions, props: {} },
  ];
}
export const forms = {
  signin: formWidgets("signin"),
  register: formWidgets("register"),
};
export const terms = [
  {
    id: "header",
    type: Widget.TermsHeader,
    props: {
      title: "Terms & conditions",
      subtitle: "Sample terms for this example",
    },
  },
  {
    id: "about",
    type: Widget.TermsSection,
    props: {
      title: "About this example",
      body: "These sample terms demonstrate a native drawer. They are placeholder content for the demo.",
    },
  },
  {
    id: "account",
    type: Widget.TermsSection,
    props: {
      title: "Your account",
      body: "Use the forms to try field validation and keyboard handling. Submitting a form shows a local confirmation; it does not create a real account.",
    },
  },
  {
    id: "privacy",
    type: Widget.TermsSection,
    props: {
      title: "Your details",
      body: "The values you enter stay in memory while the example is open. They are not sent to a server or saved on the device.",
    },
  },
  {
    id: "security",
    type: Widget.TermsSection,
    props: {
      title: "Passwords",
      body: "Password fields hide their contents. Use sample details when trying the example.",
    },
  },
  {
    id: "changes",
    type: Widget.TermsSection,
    props: {
      title: "Making changes",
      body: "Switch between Sign in and Register on the same page. Entered values stay available while you compare the short and long forms.",
    },
  },
  { id: "close", type: Widget.TermsClose, props: {} },
] as const satisfies readonly Widgets[];

export const settings = [
  {
    id: "header",
    type: Widget.TermsHeader,
    props: { title: "Layout settings", subtitle: "Safe-area mode" },
  },
  {
    id: "none",
    type: Widget.Setting,
    props: {
      mode: Mode.None,
      title: "None",
      description: "Edge-to-edge, with no safe-area padding.",
    },
  },
  {
    id: "scroll",
    type: Widget.Setting,
    props: {
      mode: Mode.Scroll,
      title: "Scroll",
      description: "Start inside the safe area, then scroll behind it.",
    },
  },
  {
    id: "offset",
    type: Widget.Setting,
    props: {
      mode: Mode.Offset,
      title: "Offset",
      description: "Keep content below the top safe area.",
    },
  },
  { id: "done", type: Widget.TermsClose, props: {} },
] as const satisfies readonly Widgets[];
