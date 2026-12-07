# Native examples

Run `pnpm demo:ios` or `pnpm demo:android` from the repository root to build a development client. Use `pnpm demo` for later Metro sessions. Native modules require a development build.

The opening page links to three working demos. Each native route mounts one `Layout<Widgets>` and uses the shared module-level `render` function. All headings, fields, and buttons are widgets in its list.

- **Onboarding:** profile fields (name, email, phone, multiline bio), first-error focus, preferences, review, and completion. Values survive Back and Edit. Interests open a paginated native dialog; `dialog.update(widgets)` appends pages without reopening it. “Start again” clears the demo profile. Nothing is sent to a server.
- **Task book:** create, read, edit, complete, filter, and delete tasks. Local pages load on scroll; tasks persist using AsyncStorage. Try saving an empty editor to focus its required title.
- **Playground:** switch between `Mode.None`, `Mode.Scroll`, and `Mode.Offset`; compare measured content and viewport heights with the keyboard open. Use long content and jump to the controls to align the “Scroll target” widget at the top, center, bottom, or 100px offset; try focus and reveal too.

Editors and delete confirmations open through `handler.current.dialog.open(items, options)` or `useLayout<Widgets>().dialog.open(...)` and inherit the same renderer. Their headings and actions are list items. Tasks persist locally using AsyncStorage.

Pastel colors mark widget boundaries. The task list and profile use `Mode.Scroll`; task details and preferences use `Mode.Offset`. `Mode.None` in the playground deliberately disables all safe-area protection.

The root TypeScript 7 configuration checks the library and example. Babel and Metro configuration also live at the repository root.
