import { observedListRef } from "./legend-list";
import { render } from "@testing-library/react-native";
import { createRef } from "react";
import { Text } from "react-native";
import * as keyboard from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Surface, Mode, useWidgetTarget, type Handlers } from "../src";
import * as geometry from "../src/utils";

test("inset changes refresh retained input geometry without remeasuring ordinary widget updates", async () => {
  const update = jest.fn(async () => {});
  const focused = keyboard.useReanimatedFocusedInput();
  const input = jest.mocked(keyboard.useReanimatedFocusedInput);
  const originalInput = input.getMockImplementation()!;
  const insets = jest.mocked(useSafeAreaInsets);
  const originalInsets = insets.getMockImplementation()!;
  input.mockReturnValue({ ...focused, update });
  insets.mockReturnValue({ top: 54, bottom: 34, left: 0, right: 0 });
  const animation = jest
    .spyOn(global, "requestAnimationFrame")
    .mockImplementation((callback) => {
      callback(0);
      return 0;
    });
  const widgets = [{ id: "email", type: "input", props: {} }];
  const renderInput = () => <Text>Email</Text>;
  try {
    const view = await render(
      <Surface widgets={widgets} render={renderInput} mode={Mode.Contained} />,
    );
    expect(update).toHaveBeenCalledTimes(1);
    await view.rerender(
      <Surface
        widgets={[...widgets]}
        render={renderInput}
        mode={Mode.Contained}
      />,
    );
    expect(update).toHaveBeenCalledTimes(1);
    await view.rerender(
      <Surface widgets={widgets} render={renderInput} mode={Mode.Edge} />,
    );
    expect(update).toHaveBeenCalledTimes(2);
  } finally {
    input.mockImplementation(originalInput);
    insets.mockImplementation(originalInsets);
    animation.mockRestore();
  }
});

test("validation can reveal a nested target without focus, or focus it explicitly", async () => {
  const layout = createRef<Handlers>();
  const focus = jest.fn();
  const target = { current: { focus, measureInWindow: jest.fn() } };
  function Input() {
    useWidgetTarget("email", target);
    return <Text>Email</Text>;
  }
  const widgets = [{ id: "email", type: "input", props: {} }];
  await render(
    <Surface
      handler={layout}
      widgets={widgets}
      render={() => <Input />}
      mode={Mode.Edge}
      showImmediately
      estimatedListSize={{ width: 400, height: 600 }}
      estimatedItemSize={100}
    />,
  );
  const list = observedListRef(widgets);
  const scroll = jest.spyOn(list, "scrollToKey").mockResolvedValue();
  const offset = jest.spyOn(list, "scrollToOffset").mockResolvedValue();
  jest
    .spyOn(list, "getState")
    .mockReturnValue({ ...list.getState(), scroll: 50 });
  const measurement = jest
    .spyOn(geometry, "measure")
    .mockImplementation(async (node) =>
      node === target.current
        ? { y: 400, height: 50 }
        : { y: 100, height: 500 },
    );
  try {
    await layout.current?.reveal("email", { position: 100 });
    expect(scroll).toHaveBeenCalled();
    expect(offset).toHaveBeenLastCalledWith({ offset: 250, animated: true });
    expect(focus).not.toHaveBeenCalled();
    await layout.current?.focus("email");
    expect(focus).toHaveBeenCalledTimes(1);
    await expect(
      layout.current?.reveal("email", { target: { current: null } }),
    ).rejects.toThrow("mounted target");
  } finally {
    measurement.mockRestore();
  }
});
