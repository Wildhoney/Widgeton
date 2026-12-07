import { useCallback, useContext } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import type { KeyboardScrollerProps, SetScrollRef } from "../../types";
import { ScrollSettings } from "../../utils";
export function KeyboardScroller({ ref, ...props }: KeyboardScrollerProps) {
  const { scrollRef, ...settings } = useContext(ScrollSettings);
  const attach = useCallback<SetScrollRef>(
    (value) => {
      if (scrollRef) scrollRef.current = value;
      const cleanup = typeof ref === "function" ? ref(value) : undefined;
      if (ref && typeof ref !== "function") ref.current = value;
      return () => {
        if (scrollRef?.current === value) scrollRef.current = null;
        if (typeof cleanup === "function") cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref?.current === value) ref.current = null;
      };
    },
    [ref, scrollRef],
  );
  return <KeyboardAwareScrollView {...props} {...settings} ref={attach} />;
}
