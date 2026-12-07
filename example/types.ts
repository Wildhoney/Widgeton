import type { ComponentRef } from "react";
import type { TextInput } from "react-native";
import { Mode, type Node } from "widgeton";
export enum Widget {
  Header,
  Field,
  TermsLink,
  TermsHeader,
  TermsSection,
  TermsClose,
  Setting,
}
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
};
export type InputInstance = ComponentRef<typeof TextInput>;
export type HeaderWidget = Node<Widget.Header, Record<string, never>>;
export type FieldWidget = Node<Widget.Field, { field: Field; next?: Field }>;
export type TermsLinkWidget = Node<Widget.TermsLink, Record<string, never>>;
export type TermsHeaderWidget = Node<
  Widget.TermsHeader,
  { title: string; subtitle: string }
>;
export type TermsSectionWidget = Node<
  Widget.TermsSection,
  { title: string; body: string }
>;
export type TermsCloseWidget = Node<Widget.TermsClose, Record<string, never>>;
export type SettingWidget = Node<
  Widget.Setting,
  { mode: Mode; title: string; description: string }
>;
export type Widgets =
  | HeaderWidget
  | FieldWidget
  | TermsLinkWidget
  | TermsHeaderWidget
  | TermsSectionWidget
  | TermsCloseWidget
  | SettingWidget;
