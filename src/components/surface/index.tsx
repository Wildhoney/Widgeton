import { useContext } from "react";
import { EnvironmentContext } from "../../utils";
import type { SurfaceProps, Widget } from "../../types";
import { SurfaceProvider } from "../provider";
import { SurfaceHost } from "../host";
/**
 * Renders a virtualized widget list with automatic native providers.
 *
 * @typeParam T - Discriminated widget union rendered by the application.
 * @param props - Widgets, renderer, shared handler, safe-area mode, and dialogs.
 * @returns A surface host, installing native providers when none are present.
 * @remarks Child dialogs share this surface's registry. Safe-area mode does
 * not disable keyboard handling; header content belongs in the widgets array.
 */
export function Surface<T extends Widget>(props: SurfaceProps<T>) {
  const provided = useContext(EnvironmentContext);
  const content = <SurfaceHost {...props} />;
  return provided ? content : <SurfaceProvider>{content}</SurfaceProvider>;
}
