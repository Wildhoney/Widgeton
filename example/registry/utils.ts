import type { WidgetRenderer } from "widgeton";
import { createElement } from "react";
import { Widget, type Widgets } from "../types";
import { FormHeader } from "../components/form-header";
import { FormField } from "../components/form-field";
import { FormActions } from "../components/form-actions";
import { TermsLink } from "../components/terms-link";
import { TermsHeader } from "../components/terms-header";
import { TermsSection } from "../components/terms-section";
import { TermsClose } from "../components/terms-close";
import { Setting } from "../components/setting";
export const render: WidgetRenderer<Widgets> = (item) => {
  switch (item.type) {
    case Widget.Header:
      return createElement(FormHeader);
    case Widget.Field:
      return createElement(FormField, item.props);
    case Widget.Actions:
      return createElement(FormActions);
    case Widget.TermsLink:
      return createElement(TermsLink);
    case Widget.TermsHeader:
      return createElement(TermsHeader, item.props);
    case Widget.TermsSection:
      return createElement(TermsSection, item.props);
    case Widget.Setting:
      return createElement(Setting, item.props);
    case Widget.TermsClose:
      return createElement(TermsClose);
  }
};
