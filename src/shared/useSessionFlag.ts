import { useCallback, useState } from "react";

// Access lasts for this tab only, even when progress is persistent.
export function useSessionFlag(key: string, value: "granted" | "completed" = "completed") {
  const [active, setActive] = useState(() => {
    try {
      return sessionStorage.getItem(key) === value;
    } catch {
      return false;
    }
  });

  const activate = useCallback(() => {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      /* Keep access in memory for this visit. */
    }
    setActive(true);
  }, [key, value]);

  return [active, activate] as const;
}
