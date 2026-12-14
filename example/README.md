# Cat example

Run `pnpm demo:ios` or `pnpm demo:android` once to build the native client, then `pnpm demo` for Metro.

Two components demonstrate Widgeton:

- `CatList` loads ten random cat photos. Shuffle or pull to refresh replaces the set; scrolling does not load more.
- `CatProfile` opens the selected cat in a native drawer and fetches available breed information. Enter a message to open an enquiry confirmation. Closing the confirmation returns to the same profile. Both drawers have a close button.

Photos and profiles come from [The Cat API](https://thecatapi.com). No API key is needed. Enquiries are a local demo: no message is sent. Network failures offer a retry, duplicate photos are filtered, and requests cancel on unmount.

All visible content, including headings, buttons, photos, inputs, and confirmation content, is rendered as widgets. TrueSheet handles the device’s bottom safe area once for Underlay and Contained; Edge disables it. Keyboard handling remains active.
