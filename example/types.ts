import type { ComponentRef } from "react";
import type { TextInput } from "react-native";
import { Mode, type Widgets as Item } from "widgeton";
export enum Widget {
  Header = "header",
  Field = "field",
  TermsLink = "terms-link",
  Actions = "actions",
  TermsHeader = "terms-header",
  TermsSection = "terms-section",
  TermsClose = "terms-close",
  Setting = "setting",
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
export type HeaderWidget = Item<Widget.Header, Record<string, never>>;
export type FieldWidget = Item<Widget.Field, { field: Field; next?: Field }>;
export type TermsLinkWidget = Item<Widget.TermsLink, Record<string, never>>;
export type ActionsWidget = Item<Widget.Actions, Record<string, never>>;
export type TermsHeaderWidget = Item<
  Widget.TermsHeader,
  { title: string; subtitle: string }
>;
export type TermsSectionWidget = Item<
  Widget.TermsSection,
  { title: string; body: string }
>;
export type TermsCloseWidget = Item<Widget.TermsClose, Record<string, never>>;
export type SettingWidget = Item<
  Widget.Setting,
  { mode: Mode; title: string; description: string }
>;
export type Widgets =
  | HeaderWidget
  | FieldWidget
  | TermsLinkWidget
  | ActionsWidget
  | TermsHeaderWidget
  | TermsSectionWidget
  | TermsCloseWidget
  | SettingWidget;
