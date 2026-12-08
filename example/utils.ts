import { createContext, useContext } from "react";
import { Keyboard } from "react-native";
import { Mode, type Handlers } from "widgeton";
import { ContactType, Type } from "./types";
import type {
  Errors,
  Field,
  FormMode,
  FormState,
  Values,
  Widgets,
  ContactField,
  ContactValues,
  ContactErrors,
  ContactState,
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
    { id: "header", type: Type.Header, props: {} },
    ...names.map((field, index) => ({
      id: field,
      type: Type.Field as const,
      props: { field, next: names[index + 1] },
    })),
    { id: "terms", type: Type.ContactLink, props: {} },
  ];
}
export const forms = {
  signin: formWidgets("signin"),
  register: formWidgets("register"),
};
export const contactFields: Record<ContactType, readonly ContactField[]> = {
  [ContactType.Enquiry]: ["email", "message"],
  [ContactType.Complaint]: [
    "name",
    "email",
    "subject",
    "order",
    "date",
    "product",
    "location",
    "reference",
    "message",
    "resolution",
  ],
};
export const contactLabels: Record<ContactField, string> = {
  name: "Your name",
  email: "Contact email",
  subject: "Subject",
  order: "Order number",
  date: "Date of incident",
  product: "Product or service",
  location: "Location",
  reference: "Previous case reference",
  message: "Your message",
  resolution: "Requested resolution",
};
export const emptyContact: ContactValues = {
  name: "",
  email: "",
  subject: "",
  order: "",
  date: "",
  product: "",
  location: "",
  reference: "",
  message: "",
  resolution: "",
};
export function contactId(field: ContactField): string {
  return `contact:${field}`;
}
export function validateContact(
  values: ContactValues,
  type: ContactType,
): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of contactFields[type]) {
    if (field !== "reference" && !values[field].trim())
      errors[field] = `${contactLabels[field]} is required.`;
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  return errors;
}
function contactWidgets(type: ContactType): readonly Widgets[] {
  const fields = contactFields[type];
  return [
    {
      id: "contact:header",
      type: Type.DialogHeader,
      props: { title: "Contact us", subtitle: "Demo form — nothing is sent" },
    },
    { id: "contact:type", type: Type.ContactType, props: {} },
    ...fields.map((field, index) => ({
      id: contactId(field),
      type: Type.ContactField as const,
      props: { field, next: fields[index + 1] },
    })),
  ];
}
export const contacts = {
  [ContactType.Enquiry]: contactWidgets(ContactType.Enquiry),
  [ContactType.Complaint]: contactWidgets(ContactType.Complaint),
};
export async function submitContact(
  layout: Handlers<Widgets>,
  form: ContactState,
): Promise<void> {
  const invalid = form.submit();
  if (invalid) await layout.focus(contactId(invalid));
  else Keyboard.dismiss();
}

export const settings = [
  {
    id: "header",
    type: Type.DialogHeader,
    props: { title: "Surface settings", subtitle: "Safe-area mode" },
  },
  {
    id: "none",
    type: Type.Setting,
    props: {
      mode: Mode.Edge,
      title: "Edge",
      description: "Edge-to-edge, with no safe-area padding.",
    },
  },
  {
    id: "scroll",
    type: Type.Setting,
    props: {
      mode: Mode.Underlay,
      title: "Underlay",
      description: "Start inside the safe area, then scroll behind it.",
    },
  },
  {
    id: "offset",
    type: Type.Setting,
    props: {
      mode: Mode.Contained,
      title: "Contained",
      description: "Keep content below the top safe area.",
    },
  },
  { id: "done", type: Type.DialogClose, props: {} },
] as const satisfies readonly Widgets[];
