import "./legend-list";
import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  NavigationContext,
  type NavigationProp,
  type ParamListBase,
} from "@react-navigation/native";
import { createRef, useMemo, useState } from "react";
import { Layout, type Handlers, type DialogOptions } from "../src";
import type { OnboardingStep, Widgets } from "../example/types";
import { OnboardingStore } from "../example/onboarding";
import {
  emptyProfile,
  onboardingPages,
  openInterests,
} from "../example/onboarding/utils";
import { render as renderWidget } from "../example/registry/utils";

test("onboarding validates fields, keeps edits between pages, and resets a completed profile", async () => {
  const handler = createRef<Handlers<Widgets>>();
  function Flow() {
    const [step, setStep] = useState<OnboardingStep>("profile");
    const navigation = useMemo(
      () => ({ navigate: setStep }) as unknown as NavigationProp<ParamListBase>,
      [],
    );
    return (
      <NavigationContext.Provider value={navigation}>
        <Layout<Widgets>
          key={step}
          handler={handler}
          widgets={onboardingPages[step]}
          render={renderWidget}
          showImmediately
          estimatedItemSize={100}
          estimatedListSize={{ width: 400, height: 1800 }}
        />
      </NavigationContext.Provider>
    );
  }
  await render(
    <OnboardingStore>
      <Flow />
    </OnboardingStore>,
  );
  const focus = jest.spyOn(handler.current!, "focus").mockResolvedValue();
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  expect(focus).toHaveBeenCalledWith("name");
  expect(screen.getByText("Enter your name.")).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText("Full name"), "Alex Demo");
  await fireEvent.changeText(screen.getByLabelText("Email address"), "invalid");
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  expect(focus).toHaveBeenLastCalledWith("email");
  await fireEvent.changeText(
    screen.getByLabelText("Email address"),
    "alex@example.com",
  );
  await fireEvent.changeText(
    screen.getByLabelText("A little about you (optional)"),
    "Design\nand long walks",
  );
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  expect(screen.getByText("A little more you.")).toBeOnTheScreen();
  await fireEvent(
    screen.getByLabelText("Occasional inspiration"),
    "valueChange",
    true,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  expect(screen.getByText("Alex Demo")).toBeOnTheScreen();
  expect(screen.getByText("Design\nand long walks")).toBeOnTheScreen();
  expect(screen.getByText("Reminders on · Inspiration on")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Edit profile" }));
  expect(screen.getByLabelText("Full name").props.value).toBe("Alex Demo");
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  await fireEvent.press(screen.getByRole("button", { name: "Finish setup" }));
  expect(screen.getByText("You’re all set.")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Start again" }));
  expect(screen.getByLabelText("Full name").props.value).toBe(
    emptyProfile.name,
  );
  expect(screen.getByLabelText("Email address").props.value).toBe(
    emptyProfile.email,
  );
});

test("the interests example appends stable widgets and honors a canceled page request", async () => {
  const open = jest
    .fn<Promise<void>, [readonly Widgets[], DialogOptions<Widgets>?]>()
    .mockResolvedValue();
  const update = jest
    .fn<Promise<void>, [readonly Widgets[]]>()
    .mockResolvedValue();
  const layout = { dialog: { open, update } } as unknown as Handlers<Widgets>;
  await openInterests(layout);
  const [initial, options] = open.mock.calls[0]!;
  expect(options?.threshold).toBe(0.5);
  const controller = new AbortController();
  await options?.onThreshold?.({
    signal: controller.signal,
    distanceFromEnd: 0,
  });
  const next = update.mock.calls[0]![0];
  expect(next.length).toBe(initial.length + 6);
  expect(next[1]).toBe(initial[1]);
  controller.abort();
  await options?.onThreshold?.({
    signal: controller.signal,
    distanceFromEnd: 0,
  });
  expect(update).toHaveBeenCalledTimes(1);
  expect(open).toHaveBeenCalledTimes(1);
});
