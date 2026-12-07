import { useContext } from "react";
import { EnvironmentContext } from "../../utils";
import type { SurfaceProps, Widget } from "../../types";
import { SurfaceProvider } from "../provider";
import { SurfaceHost } from "../surface-host";
export function Surface<T extends Widget>(props: SurfaceProps<T>) {
  const provided = useContext(EnvironmentContext);
  const content = <SurfaceHost {...props} />;
  return provided ? content : <SurfaceProvider>{content}</SurfaceProvider>;
}
