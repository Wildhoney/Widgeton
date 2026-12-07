import { createContext, useContext } from "react";
import type { Handlers, ThresholdInfo } from "widgeton";
import {
  Widget,
  type OnboardingStore,
  type OnboardingStep,
  type Profile,
  type ProfileErrors,
  type Widgets,
} from "../types";

export const OnboardingContext = createContext<OnboardingStore | null>(null);
export const emptyProfile: Profile = {
  name: "",
  email: "",
  phone: "",
  bio: "",
};
export function useOnboarding() {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error("Onboarding widgets need OnboardingStore.");
  return value;
}
export function validateProfile(profile: Profile): ProfileErrors {
  return {
    ...(!profile.name.trim() ? { name: "Enter your name." } : {}),
    ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())
      ? { email: "Enter a valid email address." }
      : {}),
  };
}
export const onboardingPages = {
  profile: [
    {
      id: "intro",
      type: Widget.DemoHeader,
      props: {
        title: "Make it yours.",
        description:
          "A few details to get started. Everything stays in this demo.",
        step: 1,
        back: true,
      },
    },
    { id: "name", type: Widget.ProfileField, props: { field: "name" } },
    { id: "email", type: Widget.ProfileField, props: { field: "email" } },
    { id: "phone", type: Widget.ProfileField, props: { field: "phone" } },
    { id: "bio", type: Widget.ProfileField, props: { field: "bio" } },
    { id: "next", type: Widget.OnboardingActions, props: { step: "profile" } },
  ],
  preferences: [
    {
      id: "intro",
      type: Widget.DemoHeader,
      props: {
        title: "A little more you.",
        description: "Choose your interests and how you like to keep in touch.",
        step: 2,
        back: true,
      },
    },
    { id: "preferences", type: Widget.Preferences, props: {} },
    {
      id: "next",
      type: Widget.OnboardingActions,
      props: { step: "preferences" },
    },
  ],
  review: [
    {
      id: "intro",
      type: Widget.DemoHeader,
      props: {
        title: "Looking good.",
        description: "Check your details. You can go back and change anything.",
        step: 3,
        back: true,
      },
    },
    { id: "review", type: Widget.Review, props: {} },
    { id: "next", type: Widget.OnboardingActions, props: { step: "review" } },
  ],
  complete: [
    {
      id: "intro",
      type: Widget.DemoHeader,
      props: {
        title: "You’re all set.",
        description:
          "Your demo profile is ready. Try the task book or explore the layout controls.",
        back: true,
      },
    },
    { id: "review", type: Widget.Review, props: {} },
    {
      id: "tasks",
      type: Widget.DemoLink,
      props: {
        title: "Open the task book",
        description: "Create, edit, complete, and delete tasks.",
        destination: "index",
        color: "#E2EEDC",
      },
    },
    {
      id: "examples",
      type: Widget.DemoLink,
      props: {
        title: "Back to examples",
        description: "Try another part of Widgeton.",
        destination: "examples",
      },
    },
  ],
} as const satisfies Record<OnboardingStep, readonly Widgets[]>;

export const interests = [
  "Design",
  "Photography",
  "Cooking",
  "Music",
  "Walking",
  "Books",
  "Travel",
  "Gardening",
  "Film",
  "Drawing",
  "Running",
  "Technology",
  "Coffee",
  "Writing",
  "Cycling",
  "Architecture",
  "Languages",
  "Yoga",
  "Games",
  "Nature",
  "Crafts",
  "Swimming",
  "Podcasts",
  "Volunteering",
];
export function openInterests(layout: Handlers<Widgets>) {
  let limit = 6;
  const cache = interests.map(
    (label) =>
      ({ id: label, type: Widget.Interest, props: { label } }) as const,
  );
  const widgets = (): readonly Widgets[] => [
    {
      id: "header",
      type: Widget.DialogHeader,
      props: { title: "Your interests" },
    },
    ...cache.slice(0, limit),
    {
      id: "status",
      type: Widget.InterestStatus,
      props: {
        visible: Math.min(limit, interests.length),
        total: interests.length,
      },
    },
  ];
  const onThreshold = async ({ signal }: ThresholdInfo) => {
    if (limit >= interests.length) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 250));
    if (signal.aborted) return;
    limit += 6;
    await layout.dialog.update(widgets());
  };
  return layout.dialog.open(widgets(), {
    style: { backgroundColor: "#EEE3F6" },
    detents: [0.6, 1],
    threshold: 0.5,
    onThreshold,
    listProps: { estimatedItemSize: 64, keyboardShouldPersistTaps: "handled" },
  });
}
