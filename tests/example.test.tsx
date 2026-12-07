import {
  observedList,
  observedListRef,
  provideInitialListLayout,
} from "./legend-list";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { TrueSheet } from "@lodev09/react-native-true-sheet/mock";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Mode } from "../src";
import { App } from "../example/components/app";
import { forms, settings, terms } from "../example/utils";

// Supply native startup geometry; the real client receives this from Yoga.
provideInitialListLayout();

async function mountForm() {
  await render(<App />);
  await fireEvent(screen.getByTestId("auth-form"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
  });
}

test("the one-page example switches between short sign in and long registration without losing values", async () => {
  await mountForm();
  expect(
    jest.mocked(KeyboardAwareScrollView).mock.calls.at(-1)?.[0].bottomOffset,
  ).toBe(16);
  expect(observedList(forms.signin).props.alignItemsAtEnd).toBeUndefined();
  expect(observedList(forms.signin).props.contentContainerStyle).toEqual({
    flexGrow: 1,
  });
  expect(observedList(forms.signin).props.ListFooterComponentStyle).toEqual({
    flexGrow: 1,
    justifyContent: "flex-end",
  });
  await fireEvent.changeText(
    screen.getByLabelText("Email address"),
    "alex@example.com",
  );
  await fireEvent.changeText(
    screen.getByLabelText("Password"),
    "demo-password",
  );
  await fireEvent.press(screen.getByRole("button", { name: "Submit sign in" }));
  expect(screen.getByText("Signed in — demo complete.")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("tab", { name: "Register" }));
  await fireEvent(screen.getByTestId("auth-form"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
  });
  expect(observedList(forms.register).props.alignItemsAtEnd).toBeUndefined();
  // New cells receive Yoga measurements before becoming interactive natively.
  for (const view of screen
    .getByTestId("auth-form")
    .queryAll(
      (view) =>
        view.type === "View" && typeof view.props.onLayout === "function",
    )) {
    await fireEvent(view, "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 84 } },
    });
  }
  expect(screen.getByLabelText("Email address").props.value).toBe(
    "alex@example.com",
  );
  await fireEvent.changeText(screen.getByLabelText("Full name"), "Alex Demo");
  await fireEvent.changeText(
    screen.getByLabelText("Confirm password"),
    "different-password",
  );
  await fireEvent.changeText(
    screen.getByLabelText("Street address"),
    "1 Example Street",
  );
  await fireEvent.changeText(screen.getByLabelText("Town or city"), "London");
  await fireEvent.changeText(screen.getByLabelText("Postcode"), "SW1A 1AA");
  const scroll = jest
    .spyOn(observedListRef(forms.register), "scrollToKey")
    .mockResolvedValue();
  await fireEvent.press(
    screen.getByRole("button", { name: "Submit registration" }),
  );
  expect(screen.getByText("Passwords must match.")).toBeOnTheScreen();
  await waitFor(() =>
    expect(scroll).toHaveBeenCalledWith(
      expect.objectContaining({ key: "string:confirm" }),
    ),
  );
  await fireEvent.changeText(
    screen.getByLabelText("Confirm password"),
    "demo-password",
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Submit registration" }),
  );
  expect(screen.getByText("Registered — demo complete.")).toBeOnTheScreen();
});

test("terms open a widget drawer with a header, sections and closing controls", async () => {
  await mountForm();
  await fireEvent.press(
    screen.getByRole("button", { name: "Terms & conditions" }),
  );
  await fireEvent(screen.getByTestId("terms-list"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
  });
  expect(observedList(terms).props.data).toBe(terms);
  expect(screen.getByText("Sample terms for this example")).toBeOnTheScreen();
  expect(screen.getByText("Your details")).toBeOnTheScreen();
  expect(
    screen.getByRole("button", { name: "Close drawer" }),
  ).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Done" }));
  expect(Object.values(TrueSheet.instances)[0]?.dismiss).toHaveBeenCalled();
});

test("settings change the safe-area mode while keeping the same main list", async () => {
  await mountForm();
  const list = observedListRef(forms.signin);
  await fireEvent.press(screen.getByRole("button", { name: "Settings" }));
  await fireEvent(screen.getByTestId("settings-list"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 800 } },
  });
  expect(observedList(settings).props.data).toBe(settings);
  await fireEvent.press(screen.getByRole("radio", { name: "None" }));
  expect(
    screen.getByRole("radio", { name: "None" }).props.accessibilityState
      .checked,
  ).toBe(true);
  expect(
    screen.getAllByTestId("widgeton-safe-top")[0]?.props.style.height,
  ).toBe(0);
  await fireEvent.press(screen.getByRole("radio", { name: "Offset" }));
  expect(
    screen.getByRole("radio", { name: Mode[Mode.Offset] }).props
      .accessibilityState.checked,
  ).toBe(true);
  expect(observedListRef(forms.signin)).toBe(list);
});
