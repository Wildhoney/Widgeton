import { useLayoutRoute } from "widgeton";
import { useTasks } from "../store/utils";
export function useCurrentTask() {
  const route = useLayoutRoute();
  return useTasks().tasks.find((task) => task.id === route.params?.id);
}
