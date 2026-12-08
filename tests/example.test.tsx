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
import { forms, settings, contacts } from "../example/utils";
import { ContactType } from "../example/types";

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

test("contact switches between short enquiry and long complaint in the same drawer", async () => {
  await mountForm();
  await fireEvent.press(screen.getByRole("button", { name: "Contact us" }));
  async function measureContact() {
    await fireEvent(screen.getByTestId("contact-list"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
    });
    for (const view of screen
      .getByTestId("contact-list")
      .queryAll(
        (view) =>
          view.type === "View" && typeof view.props.onLayout === "function",
      )) {
      await fireEvent(view, "layout", {
        nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 84 } },
      });
    }
  }
  await measureContact();
  expect(observedList(contacts[ContactType.Enquiry]).props.data).toBe(
    contacts[ContactType.Enquiry],
  );
  await fireEvent.changeText(
    screen.getByLabelText("Contact email"),
    "alex@example.com",
  );
  await fireEvent.changeText(
    screen.getByLabelText("Your message"),
    "Please help.",
  );
  const instance = Object.values(TrueSheet.instances)[0]!;
  const presentations = jest.mocked(instance.present).mock.calls.length;
  await fireEvent.press(screen.getByRole("tab", { name: "Complaint" }));
  await measureContact();
  expect(screen.getByLabelText("Contact email").props.value).toBe(
    "alex@example.com",
  );
  expect(screen.getByLabelText("Requested resolution")).toBeOnTheScreen();
  expect(instance.present).toHaveBeenCalledTimes(presentations);
  const scroll = jest
    .spyOn(observedListRef(contacts[ContactType.Complaint]), "scrollToKey")
    .mockResolvedValue();
  await fireEvent.press(screen.getByRole("button", { name: "Send message" }));
  await waitFor(() =>
    expect(scroll).toHaveBeenCalledWith(
      expect.objectContaining({ key: "string:contact:name" }),
    ),
  );
  await fireEvent.press(screen.getByRole("tab", { name: "Enquiry" }));
  await measureContact();
  expect(screen.getByLabelText("Your message").props.value).toBe(
    "Please help.",
  );
  await fireEvent.press(screen.getByRole("button", { name: "Send message" }));
  expect(
    screen.getByText("Message received — demo complete."),
  ).toBeOnTheScreen();
});

test("settings change the safe-area mode while keeping the same main list", async () => {
  await mountForm();
  const list = observedListRef(forms.signin);
  await fireEvent.press(screen.getByRole("button", { name: "Settings" }));
  await fireEvent(screen.getByTestId("settings-list"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 800 } },
  });
  expect(observedList(settings).props.data).toBe(settings);
  await fireEvent.press(screen.getByRole("radio", { name: Mode[Mode.Edge] }));
  expect(
    screen.getByRole("radio", { name: Mode[Mode.Edge] }).props
      .accessibilityState.checked,
  ).toBe(true);
  expect(
    screen.getAllByTestId("widgeton-safe-top")[0]?.props.style.height,
  ).toBe(0);
  await fireEvent.press(
    screen.getByRole("radio", { name: Mode[Mode.Contained] }),
  );
  expect(
    screen.getByRole("radio", { name: Mode[Mode.Contained] }).props
      .accessibilityState.checked,
  ).toBe(true);
  expect(observedListRef(forms.signin)).toBe(list);
});
