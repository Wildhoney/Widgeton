# Forms example

Run `pnpm demo:ios` or `pnpm demo:android` from the repository root to build the native client, then use `pnpm demo` for Metro.

One page switches between a short **Sign in** form and a long **Register** form. Fields start at the top, and a flexible list footer keeps the button at the bottom. The viewport contracts with the keyboard when the content fits. Register scrolls normally and its button stays after the fields.

**Contact us** opens a native drawer with a short Enquiry form. Switch to Complaint for a longer form that scrolls; changing its JSX props updates the widgets without reopening the drawer or losing your entries. Both forms include validation and a flexible submit button. This is a local demo; nothing is sent.

**Settings** switches the safe-area mode between Edge, Underlay, and Contained on the same page.
