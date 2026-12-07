import { observedList } from "./legend-list";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { Surface, type Widget } from "../src";

type Item = Widget<"label", { label: string }>;
const listProps = {
  showImmediately: true,
  estimatedItemSize: 100,
  estimatedListSize: { width: 400, height: 600 },
};

test("appending a page preserves existing rows and native renderer identity", async () => {
  const first: Item = { id: "a", type: "label", props: { label: "A" } };
  const second: Item = { id: "b", type: "label", props: { label: "B" } };
  const renderer = jest.fn((item: Item) => <Text>{item.props.label}</Text>);
  const initial = [first];
  const { rerender } = await render(
    <Surface widgets={initial} render={renderer} {...listProps} />,
  );
  const nativeRender = observedList(initial).props.renderItem;
  renderer.mockClear();
  const appended = [first, second];
  await rerender(
    <Surface widgets={appended} render={renderer} {...listProps} />,
  );
  expect(screen.getByText("B")).toBeOnTheScreen();
  expect(renderer.mock.calls.filter(([item]) => item.id === "a")).toHaveLength(
    0,
  );
  expect(
    renderer.mock.calls.filter(([item]) => item.id === "b").length,
  ).toBeGreaterThan(0);
  expect(observedList(appended).props.renderItem).toBe(nativeRender);
  renderer.mockClear();
  const updated = [first, { ...second, props: { label: "Changed" } }];
  await rerender(
    <Surface widgets={updated} render={renderer} {...listProps} />,
  );
  expect(screen.getByText("Changed")).toBeOnTheScreen();
  expect(renderer.mock.calls.filter(([item]) => item.id === "a")).toHaveLength(
    0,
  );
});

test("a changed renderer updates output while preserving component state", async () => {
  function Counter({ label }: { label: string }) {
    const [count, setCount] = useState(0);
    return (
      <Pressable role="button" onPress={() => setCount((value) => value + 1)}>
        <Text>
          {label} {count}
        </Text>
      </Pressable>
    );
  }
  const widgets: Item[] = [
    { id: "counter", type: "label", props: { label: "Before" } },
  ];
  const { rerender } = await render(
    <Surface
      widgets={widgets}
      render={(item) => <Counter label={item.props.label} />}
      {...listProps}
    />,
  );
  const adapter = observedList(widgets).props.renderItem;
  await fireEvent.press(screen.getByRole("button"));
  await rerender(
    <Surface
      widgets={widgets}
      render={() => <Counter label="After" />}
      {...listProps}
    />,
  );
  expect(screen.getByText("After 1")).toBeOnTheScreen();
  expect(observedList(widgets).props.renderItem).toBe(adapter);
});

test("an infinite dataset is virtualized rather than rendering every row", async () => {
  const widgets: Item[] = Array.from({ length: 1000 }, (_, id) => ({
    id,
    type: "label",
    props: { label: `Row ${id}` },
  }));
  const renderer = jest.fn((item: Item) => <Text>{item.props.label}</Text>);
  await render(<Surface widgets={widgets} render={renderer} {...listProps} />);
  expect(screen.getByText("Row 0")).toBeOnTheScreen();
  expect(renderer.mock.calls.length).toBeLessThan(1000);
});
