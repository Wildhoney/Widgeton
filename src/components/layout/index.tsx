import { useContext } from "react";
import { EnvironmentContext } from "../../utils";
import type { LayoutProps, Widgets } from "../../types";
import { LayoutProvider } from "../provider";
import { DialogHost } from "../dialog-host";
export function Layout<T extends Widgets>(props: LayoutProps<T>) {
  const provided = useContext(EnvironmentContext);
  const content = <DialogHost {...props} />;
  return provided ? content : <LayoutProvider>{content}</LayoutProvider>;
}
