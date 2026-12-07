import { Layout, Mode } from "widgeton";
import { Widget, type Widgets } from "../../types";
import { render } from "../../registry/utils";
const widgets = [
  {
    id: "intro",
    type: Widget.DemoHeader,
    props: {
      title: "Try the building blocks.",
      description:
        "A small native app, built from widgets. Pick a place to begin.",
    },
  },
  {
    id: "onboarding",
    type: Widget.DemoLink,
    props: {
      title: "Start onboarding",
      description: "Profile fields, validation, preferences, and review.",
      destination: "profile",
      color: "#E2EEDC",
    },
  },
  {
    id: "tasks",
    type: Widget.DemoLink,
    props: {
      title: "Open the task book",
      description:
        "A complete CRUD flow with native editors and infinite scrolling.",
      destination: "index",
      color: "#EEE3F6",
    },
  },
  {
    id: "playground",
    type: Widget.DemoLink,
    props: {
      title: "Layout playground",
      description:
        "Compare safe areas, keyboard resizing, and scroll positions.",
      destination: "playground",
    },
  },
] as const satisfies readonly Widgets[];
export function ExamplesScreen() {
  return (
    <Layout<Widgets>
      widgets={widgets}
      render={render}
      mode={Mode.Scroll}
      estimatedItemSize={180}
    />
  );
}
