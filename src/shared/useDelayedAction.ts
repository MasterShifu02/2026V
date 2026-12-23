import { useEffect, useRef, useState } from "react";

// Cancel pending transitions when the user leaves a scene (e.g. browser Back).
export function useDelayedAction(delayMs: number) {
  const timeout = useRef<number>();
  const [pending, setPending] = useState(false);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function start(action: () => void) {
    if (timeout.current !== undefined) return;
    setPending(true);
    timeout.current = window.setTimeout(() => {
      timeout.current = undefined;
      setPending(false);
      action();
    }, delayMs);
  }

  return [pending, start] as const;
}
