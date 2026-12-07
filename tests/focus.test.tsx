import { observedListRef } from "./legend-list";
import { render } from "@testing-library/react-native";
import { createRef } from "react";
import { Text } from "react-native";
import { Layout, Mode, useWidgetTarget, type LayoutHandle } from "../src";
import * as geometry from "../src/utils";

test("validation can reveal a nested target without focus, or focus it explicitly", async () => {
  const layout = createRef<LayoutHandle>();
  const focus = jest.fn();
  const target = { current: { focus, measureInWindow: jest.fn() } };
  function Input() {
    useWidgetTarget("email", target);
    return <Text>Email</Text>;
  }
  const widgets = [{ id: "email", type: "input", props: {} }];
  await render(
    <Layout
      handler={layout}
      widgets={widgets}
      render={() => <Input />}
      mode={Mode.None}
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
