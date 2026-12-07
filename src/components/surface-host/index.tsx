import { useMemo } from "react";
import { createDialogRegistry, DialogContext } from "../../utils";
import type { SurfaceProps, Widget } from "../../types";
import { Content } from "../content";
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
