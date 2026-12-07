import type { ComponentRef, RefObject } from "react";
import type { TextInput } from "react-native";
import { Mode, type Widget, type Handlers } from "widgeton";
export enum Type {
  Header,
  Field,
  ContactLink,
  ContactType,
  ContactField,
  DialogHeader,
  DialogClose,
  Setting,
}
export enum Id {
  Contact,
  Settings,
}
export enum ContactType {
  Enquiry,
  Complaint,
}
export type ContactField =
  | "name"
  | "email"
  | "subject"
  | "order"
  | "date"
  | "product"
  | "location"
  | "reference"
  | "message"
  | "resolution";
export type ContactValues = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;
export type ContactState = {
  type: ContactType;
  values: ContactValues;
  errors: ContactErrors;
  message: string;
  change: (field: ContactField, value: string) => void;
  switchType: (type: ContactType) => Promise<void>;
  submit: () => ContactField | undefined;
};
export type FormMode = "signin" | "register";
export type Field =
  | "name"
  | "email"
  | "phone"
  | "password"
  | "confirm"
  | "address"
  | "city"
  | "postcode";
export type Values = Record<Field, string>;
export type Errors = Partial<Record<Field, string>>;
export type FormState = {
  mode: FormMode;
  layoutMode: Mode;
  setLayoutMode: (mode: Mode) => void;
  values: Values;
  errors: Errors;
  message: string;
  change: (field: Field, value: string) => void;
  switchMode: (mode: FormMode) => void;
  submit: () => Promise<void>;
  contact: ContactState;
  openDialog: (id: Id) => Promise<void>;
};
export type InputInstance = ComponentRef<typeof TextInput>;
export type HeaderWidget = Widget<Type.Header, Record<string, never>>;
export type FieldWidget = Widget<Type.Field, { field: Field; next?: Field }>;
export type ContactLinkWidget = Widget<Type.ContactLink, Record<string, never>>;
export type ContactTypeWidget = Widget<Type.ContactType, Record<string, never>>;
export type ContactFieldWidget = Widget<
  Type.ContactField,
  { field: ContactField; next?: ContactField }
>;
export type DialogHeaderWidget = Widget<
  Type.DialogHeader,
  { title: string; subtitle: string }
>;
export type DialogCloseWidget = Widget<Type.DialogClose, Record<string, never>>;
export type SettingWidget = Widget<
  Type.Setting,
  { mode: Mode; title: string; description: string }
>;
export type Widgets =
  | HeaderWidget
  | FieldWidget
  | ContactLinkWidget
  | ContactTypeWidget
  | ContactFieldWidget
  | DialogHeaderWidget
  | DialogCloseWidget
  | SettingWidget;

export type DialogComponentProps = {
  handler: RefObject<Handlers<Widgets> | null>;
};
