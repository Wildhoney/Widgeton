import { observedListByTestId, provideInitialListLayout } from "./legend-list";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { TrueSheet } from "@lodev09/react-native-true-sheet/mock";
import { CatList } from "../example/components/cat-list";
import { Type, type Cat } from "../example/types";
import { useCats } from "../example/utils";

provideInitialListLayout();
const cats: Cat[] = Array.from({ length: 10 }, (_, index) => ({
  id: "cat-" + index,
  url: "https://cdn2.thecatapi.com/images/cat-" + index + ".jpg",
  width: 640,
  height: 480,
}));
const profile: Cat = {
  ...cats[0]!,
  breeds: [
    {
      name: "Bengal",
      description: "A playful spotted cat.",
      origin: "United States",
      life_span: "12-16",
      temperament: "Active, Friendly",
    },
  ],
};
function response(data: unknown) {
  return { ok: true, json: async () => data } as Response;
}
let fetcher: jest.SpyInstance;
beforeEach(() => {
  fetcher = jest
    .spyOn(global, "fetch")
    .mockImplementation(async (url) =>
      response(String(url).includes("/search?") ? cats : profile),
    );
});
afterEach(() => fetcher.mockRestore());
async function mountCats() {
  await render(<CatList />);
  await fireEvent(screen.getByTestId("cat-feed"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
  });
  await waitFor(() =>
    expect(
      observedListByTestId("cat-feed").props.data?.filter(
        (widget) => widget.type === Type.Cat,
      ),
    ).toHaveLength(10),
  );
}

test("the feed shows ten cats, never paginates, and shuffle replaces the set", async () => {
  await mountCats();
  const list = observedListByTestId("cat-feed");
  const before = fetcher.mock.calls.length;
  expect(list.props.data).toHaveLength(11);
  expect(list.props.data?.some((widget) => widget.type === Type.Status)).toBe(
    false,
  );
  await act(async () => {
    list.props.onEndReached?.({ distanceFromEnd: 0 });
  });
  expect(fetcher).toHaveBeenCalledTimes(before);
  fetcher.mockResolvedValueOnce(
    response(cats.map((cat) => ({ ...cat, id: "new-" + cat.id }))),
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Show 10 new cats" }),
  );
  await waitFor(() =>
    expect(
      observedListByTestId("cat-feed").props.data?.some(
        (widget) => widget.id === "new-cat-0",
      ),
    ).toBe(true),
  );
  const next = observedListByTestId("cat-feed").props.data!;
  expect(next.filter((widget) => widget.type === Type.Cat)).toHaveLength(10);
  expect(next.some((widget) => widget.id === "cat-0")).toBe(false);
  expect(fetcher.mock.calls.at(-1)?.[0]).toContain("order=RAND");
  expect(fetcher).toHaveBeenCalledTimes(before + 1);
});

test("duplicate photos are topped up to ten unique cats", async () => {
  fetcher.mockResolvedValueOnce(
    response([cats[0], cats[0], ...cats.slice(1, 9)]),
  );
  fetcher.mockResolvedValueOnce(response([cats[9]]));
  await mountCats();
  const images = observedListByTestId("cat-feed").props.data!.filter(
    (widget) => widget.type === Type.Cat,
  );
  expect(new Set(images.map((widget) => widget.id)).size).toBe(10);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

test("tapping a cat presents its profile and Back to cats dismisses the drawer", async () => {
  await mountCats();
  await fireEvent.press(
    screen.getByRole("button", { name: "View cat profile cat-0" }),
  );
  await fireEvent(screen.getByTestId("cat-profile"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
  });
  await waitFor(() => expect(screen.getByText("Bengal")).toBeOnTheScreen());
  expect(screen.getByText("A playful spotted cat.")).toBeOnTheScreen();
  const sheet = Object.values(TrueSheet.instances)[0]!;
  expect(sheet.present).toHaveBeenCalledTimes(1);
  expect(
    fetcher.mock.calls.some(([url]) => String(url).endsWith("/cat-0")),
  ).toBe(true);
  await fireEvent.press(screen.getByRole("button", { name: "Back to cats" }));
  expect(sheet.dismiss).toHaveBeenCalledTimes(1);
});

test("a failed photo request offers a working retry", async () => {
  fetcher.mockRejectedValueOnce(new Error("Offline"));
  await render(<CatList />);
  await fireEvent(screen.getByTestId("cat-feed"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
  });
  await waitFor(() =>
    expect(
      screen.getByText("Couldn’t load cats. Try again."),
    ).toBeOnTheScreen(),
  );
  await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "View cat profile cat-0" }),
    ).toBeOnTheScreen(),
  );
});

test("unmounting the feed cancels its pending network request", async () => {
  let signal: AbortSignal | undefined;
  fetcher.mockImplementation((_url: string, options: RequestInit) => {
    signal = options.signal ?? undefined;
    return new Promise(() => {});
  });
  function Probe() {
    useCats();
    return null;
  }
  const view = await render(<Probe />);
  expect(signal?.aborted).toBe(false);
  await view.unmount();
  expect(signal?.aborted).toBe(true);
});

test.each(["Back to cat profile", "Close confirmation", "swipe"])(
  "confirmation returns to the selected profile through %s",
  async (action) => {
    await mountCats();
    await fireEvent.press(
      screen.getByRole("button", { name: "View cat profile cat-0" }),
    );
    await fireEvent(screen.getByTestId("cat-profile"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1600 } },
    });
    await waitFor(() => expect(screen.getByText("Bengal")).toBeOnTheScreen());
    await fireEvent.press(screen.getByRole("button", { name: "Send enquiry" }));
    expect(
      screen.getByText("Write a message before sending your enquiry."),
    ).toBeOnTheScreen();
    await fireEvent.changeText(
      screen.getByLabelText("Your enquiry"),
      "Tell me more about this cat.",
    );
    await fireEvent.press(screen.getByRole("button", { name: "Send enquiry" }));
    await fireEvent(screen.getByTestId("enquiry-confirmation"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 500 } },
    });
    await waitFor(() =>
      expect(screen.getByText("Thanks for your enquiry.")).toBeOnTheScreen(),
    );
    const sheets = Object.values(TrueSheet.instances);
    const profileSheet = sheets[0]!;
    const confirmationSheet = sheets[1]!;
    expect(confirmationSheet!.props.detents).toEqual([0.32]);
    expect(profileSheet!.dismiss).toHaveBeenCalledTimes(1);
    if (action === "swipe") {
      await act(() =>
        confirmationSheet!.props.onDidDismiss?.({
          nativeEvent: null,
        } as Parameters<
          NonNullable<typeof confirmationSheet.props.onDidDismiss>
        >[0]),
      );
    } else {
      await fireEvent.press(screen.getByRole("button", { name: action }));
    }
    await waitFor(() => expect(profileSheet!.present).toHaveBeenCalledTimes(2));
    expect(screen.getByText("Bengal")).toBeOnTheScreen();
    expect(screen.getByLabelText("Your enquiry").props.value).toBe(
      "Tell me more about this cat.",
    );
    expect(
      fetcher.mock.calls.some(([url]) => String(url).includes("enquir")),
    ).toBe(false);
  },
);
