import { Mode, type ListState } from "../src/types";
import {
  contentSpacing,
  caretClearance,
  naturalContentHeight,
  keyboardOverlap,
  safeGeometry,
  scrollAlignment,
  shouldResize,
  inspectWidgets,
} from "../src/utils";

test("keyboard clearance accounts for the space below the caret without adding negative padding", () => {
  expect(caretClearance(44, 28)).toBe(16);
  expect(caretClearance(44, 44)).toBe(0);
  expect(caretClearance(44, 60)).toBe(0);
  expect(caretClearance(44, -2)).toBe(44);
});

test("bottom alignment excludes flexible space but preserves user padding and safe edges", () => {
  const spacing = contentSpacing({
    style: [{ padding: 12 }, { paddingTop: 20 }],
    contentContainerStyle: { paddingVertical: 8, rowGap: 10 },
  });
  expect(spacing).toEqual({ padding: 48, gap: 10, minimum: 0 });
  const state = {
    data: [1, 2],
    positionAtIndex: (index: number) => index * 180,
    sizeAtIndex: () => 180,
  } satisfies ListState;
  const metrics = { items: 360, header: 47, footer: 34, native: 844 };
  expect(naturalContentHeight(state, metrics, spacing)).toBe(479);
  // The keyboard changes native height, not the form's intrinsic height.
  expect(
    naturalContentHeight(state, { ...metrics, native: 509 }, spacing),
  ).toBe(479);
  expect(shouldResize(479, 844, 335)).toBe(true);
  expect(shouldResize(600, 844, 335)).toBe(false);
});

test("intrinsic height uses public measurements and retains minimum content height", () => {
  const state = {
    data: [1, 2],
    positionAtIndex: (index: number) => 50 + index * 100,
    sizeAtIndex: () => 100,
  } satisfies ListState;
  const metrics = { header: 47, footer: 34, native: 844 };
  const spacing = { padding: 20, gap: 0, minimum: 0 };
  expect(naturalContentHeight(state, metrics, spacing)).toBe(301);
  expect(
    naturalContentHeight(state, metrics, { ...spacing, minimum: 600 }),
  ).toBe(600);
  expect(naturalContentHeight(undefined, metrics, spacing)).toBe(844);
  expect(naturalContentHeight({ ...state, data: [] }, metrics, spacing)).toBe(
    101,
  );
});

test.each([
  [Mode.Edge, 0, 0, 0],
  [Mode.Underlay, 0, 47, 34],
  [Mode.Contained, 47, 0, 34],
  [Mode.Underlay | Mode.Contained, 47, 0, 34],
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
    expect(safeGeometry(Mode.Underlay, { top: 0, bottom }).bottom).toBe(bottom);
    expect(safeGeometry(Mode.Edge, { top: 47, bottom }).bottom).toBe(0);
    expect(safeGeometry(Mode.Underlay, { top: 47, bottom }, true)).toEqual({
      viewport: 0,
      content: 0,
      bottom: 0,
      scroll: 0,
    });
    expect(safeGeometry(Mode.Edge, { top: 47, bottom }, true).bottom).toBe(0);
  }
  expect(safeGeometry(Mode.Contained, { top: 47, bottom: 34 }, true)).toEqual({
    viewport: 0,
    content: 0,
    bottom: 0,
    scroll: 0,
  });
});

test("scroll alignment accounts for safe space and caller offsets", () => {
  const geometry = safeGeometry(Mode.Underlay, { top: 47, bottom: 34 });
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
  const last = { id: "1", type: "feed", props: {}, onThreshold: load };
  const inventory = inspectWidgets([first, last]);
  expect(inventory.lastLoader).toBe(last);
  expect(inventory.loaders.size).toBe(1);
  expect(() => inspectWidgets([first, first])).toThrow("Duplicate widget id");
});
