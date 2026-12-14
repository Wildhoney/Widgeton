/**
 * Typed widgets, keyboard-aware surfaces, and declarative native dialogs.
 *
 * @remarks
 * Only consumer-facing components, hooks, safe-area mode, and data types are
 * exposed here. Rendering adapters and native controllers remain internal.
 *
 * @packageDocumentation
 */
export { Dialog } from "./components/dialog";
export { Surface } from "./components/surface";
export { useHandler, useSurface } from "./utils";
export { Mode } from "./types";
export type { Handlers, Widget } from "./types";
