import { useCallback, useState } from "react";

// Existing saves use both "granted" (access/items) and "completed" (activities).
export function useSessionFlag(key: string, value: "granted" | "completed" = "completed") {
  const [active, setActive] = useState(() => sessionStorage.getItem(key) === value);

  const activate = useCallback(() => {
    sessionStorage.setItem(key, value);
    setActive(true);
  }, [key, value]);

  return [active, activate] as const;
}
