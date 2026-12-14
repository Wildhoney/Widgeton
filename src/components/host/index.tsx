import { useMemo } from "react";
import { createDialogRegistry, DialogContext } from "../../utils";
import type { SurfaceProps, Widget } from "../../types";
import { Content } from "../content";
/**
 * Owns the registry shared by a surface and its declarative dialogs.
 *
 * @typeParam T - Widget union accepted by the surface.
 * @param props - Surface content and child dialog declarations.
 * @returns Sibling content and dialogs beneath one registry provider.
 * @internal
 */
export function SurfaceHost<T extends Widget>({
  children,
  ...props
}: SurfaceProps<T>) {
  const registry = useMemo(
    () => createDialogRegistry(props.handler),
    [props.handler],
  );
  return (
    <DialogContext.Provider value={registry}>
      <Content {...props} />
      {children}
    </DialogContext.Provider>
  );
}
