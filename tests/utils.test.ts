import { Mode } from "../src/types";
import {
  keyboardOverlap,
  safeGeometry,
  scrollAlignment,
  shouldResize,
  inspectWidgets,
} from "../src/utils";

test.each([
  [Mode.None, 0, 0, 0],
  [Mode.Scroll, 0, 47, 34],
  [Mode.Offset, 47, 0, 34],
  [Mode.Scroll | Mode.Offset, 47, 0, 34],
])(
  "safe mode %s composes top and bottom geometry",
  (safe, viewport, content, bottom) => {
    expect(safeGeometry(safe, { top: 47, bottom: 34 })).toEqual({
      viewport,
      content,
      bottom,
      scroll: content,
    });
  },
);

test("Android live bottom inset changes are respected without mode assumptions", () => {
  for (const bottom of [48, 24, 0, 16]) {
    expect(safeGeometry(Mode.Scroll, { top: 0, bottom }).bottom).toBe(bottom);
    expect(safeGeometry(Mode.None, { top: 47, bottom }).bottom).toBe(0);
  }
  expect(safeGeometry(Mode.Offset, { top: 47, bottom: 34 }, true)).toEqual({
    viewport: 0,
    content: 0,
    bottom: 0,
    scroll: 0,
  });
});

test("scroll alignment accounts for safe space and caller offsets", () => {
  const geometry = safeGeometry(Mode.Scroll, { top: 47, bottom: 34 });
  expect(scrollAlignment("top", geometry)).toEqual({
    viewPosition: 0,
    viewOffset: 47,
  });
  expect(scrollAlignment(100, geometry)).toEqual({
    viewPosition: 0,
    viewOffset: 147,
  });
  expect(scrollAlignment("bottom", geometry)).toEqual({
    viewPosition: 1,
    viewOffset: -34,
  });
  expect(scrollAlignment("center", geometry)).toEqual({
    viewPosition: 0.5,
    viewOffset: 6.5,
  });
});

test("resize threshold uses measured content plus actual keyboard overlap", () => {
  expect(shouldResize(400, 800, 300)).toBe(true);
  expect(shouldResize(500, 800, 300)).toBe(true);
  expect(shouldResize(501, 800, 300)).toBe(false);
  expect(shouldResize(0, 0, 0)).toBe(false);
  expect(keyboardOverlap(600, 50, 900, 300)).toBe(50);
  expect(keyboardOverlap(400, 0, 900, 300)).toBe(0);
  expect(keyboardOverlap(800, 0, 800, 300)).toBe(300);
});

test("widget IDs remain unique and pagination uses the last loader", () => {
  const load = () => {};
  const first = { id: 1, type: "title", props: {} };
  const last = { id: "1", type: "feed", props: {}, onEndReached: load };
  const inventory = inspectWidgets([first, last]);
  expect(inventory.lastLoader).toBe(last);
  expect(inventory.loaders.size).toBe(1);
  expect(() => inspectWidgets([first, first])).toThrow("Duplicate widget id");
});
