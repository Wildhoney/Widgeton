import { useCallback, useEffect, useRef, useState } from "react";
import { Type, type Cat, type CatWidget } from "./types";

const api = "https://api.thecatapi.com/v1/images";
/** Fetches public JSON without an API key and reports HTTP failures. */
async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(api + path, {
    signal,
    headers: { Accept: "application/json", "User-Agent": "Widgeton-Demo/1.0" },
  });
  if (!response.ok) throw new Error("Cat API returned " + response.status);
  return response.json();
}
/** Loads the full public profile; search results may omit breed details. */
export function fetchCat(id: string, signal: AbortSignal): Promise<Cat> {
  return request("/" + encodeURIComponent(id), signal);
}
/** Loads exactly ten unique random photos, topping up a duplicate API batch. */
async function randomCats(signal: AbortSignal): Promise<CatWidget[]> {
  const unique = new Map<string, Cat>();
  for (let attempt = 0; unique.size < 10 && attempt < 3; attempt += 1) {
    const cats = await request<Cat[]>(
      "/search?limit=10&has_breeds=1&mime_types=jpg,png&order=RAND&t=" +
        Date.now() +
        "-" +
        attempt,
      signal,
    );
    for (const cat of cats) if (cat.id && cat.url) unique.set(cat.id, cat);
  }
  if (unique.size < 10) throw new Error("Not enough cat photos were returned.");
  return [...unique.values()].slice(0, 10).map((cat) => ({
    id: cat.id,
    type: Type.Cat,
    props: { cat },
  }));
}
/** Replaces the current ten-photo set on mount, shuffle, or pull-to-refresh. */
export function useCats() {
  const [widgets, setWidgets] = useState<CatWidget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setError("");
    try {
      const next = await randomCats(controller.signal);
      if (!controller.signal.aborted) setWidgets(next);
    } catch {
      if (!controller.signal.aborted)
        setError("Couldn’t load cats. Try again.");
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setLoading(false);
      }
    }
  }, []);
  useEffect(() => {
    void load();
    return () => {
      const controller = pending.current;
      pending.current = null;
      controller?.abort();
    };
  }, [load]);
  return { widgets, loading, error, load };
}
