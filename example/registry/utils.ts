import type { WidgetRenderer } from "widgeton";
import { createElement } from "react";
import { Type, type Widgets } from "../types";
import { FormHeader } from "../components/form-header";
import { FormField } from "../components/form-field";
import { ContactLink } from "../components/contact-link";
import { DialogHeader } from "../components/dialog-header";
import { ContactType } from "../components/contact-type";
import { ContactField } from "../components/contact-field";
import { DialogClose } from "../components/dialog-close";
import { Setting } from "../components/setting";
export const render: WidgetRenderer<Widgets> = (item) => {
  switch (item.type) {
    case Type.Header:
      return createElement(FormHeader);
    case Type.Field:
      return createElement(FormField, item.props);
    case Type.ContactLink:
      return createElement(ContactLink);
    case Type.DialogHeader:
      return createElement(DialogHeader, item.props);
    case Type.ContactType:
      return createElement(ContactType);
    case Type.ContactField:
      return createElement(ContactField, item.props);
    case Type.Setting:
      return createElement(Setting, item.props);
    case Type.DialogClose:
      return createElement(DialogClose);
  }
};
