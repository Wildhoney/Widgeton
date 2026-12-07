# Native task book

Run `pnpm demo:ios` or `pnpm demo:android` from the repository root to build a development client. Use `pnpm demo` for later Metro sessions. Native modules require a development build.

Each native route mounts one `Layout<AppWidgets>` with `handler`, a data array, and the shared module-level `renderWidget` function. The discriminated union in `types.ts` connects widget types to their props. Existing task items retain their object references when a page is appended.

Editors and delete confirmations open through `handler.current.dialog.open(items, options)` or `useLayout<AppWidgets>().dialog.open(...)` and inherit the same renderer. Their headings and actions are list items. Tasks persist locally using AsyncStorage.

Pastel colors mark widget boundaries. Scroll to load local pages, switch to short content to compare keyboard behavior, and save an empty editor to try focus validation. The home route uses `Mode.Scroll`; details uses `Mode.Offset`.

The root TypeScript 7 configuration checks the library and example. Babel and Metro configuration also live at the repository root.
