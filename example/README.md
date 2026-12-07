# Forms example

Run `pnpm demo:ios` or `pnpm demo:android` from the repository root to build the native client, then use `pnpm demo` for Metro.

One page switches between a short **Sign in** form and a long **Register** form. Fields start at the top, and a flexible list footer keeps the button at the bottom. The viewport contracts with the keyboard when the content fits. Register scrolls normally and its button stays after the fields.

**Terms & conditions** opens a native drawer through `useLayout().dialog.open(...)`, with its own LegendList of header, sections, and a Done button. All content stays inside the list, including the form’s flexible footer. This is a UI demo with local validation and no authentication service.

**Settings** switches the safe-area mode between None, Scroll, and Offset on the same page.
