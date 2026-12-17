import { useEffect, useRef, useState } from "react";

type UniverseReturnButtonProps = {
  onReturn: () => void;
};

const holdMs = 800;

export function UniverseReturnButton({ onReturn }: UniverseReturnButtonProps): JSX.Element {
  const timer = useRef<number>();
  const input = useRef<number | string>();
  const [state, setState] = useState<"idle" | "holding" | "hint">("idle");

  function cancel() {
    window.clearTimeout(timer.current);
    input.current = undefined;
    setState("idle");
  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, []);

  function start(id: number | string) {
    if (input.current !== undefined) return;
    window.clearTimeout(timer.current);
    input.current = id;
    setState("holding");
    timer.current = window.setTimeout(onReturn, holdMs);
  }

  function release(id: number | string) {
    if (input.current !== id) return;
    cancel();
    setState("hint");
    timer.current = window.setTimeout(cancel, 1400);
  }

  return (
    <button
      type="button"
      className="universe-return-button"
      aria-label="Tilbake til universet"
      aria-description="Hold inne i 0,8 sekunder for å gå tilbake."
      data-state={state}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start(event.pointerId);
      }}
      onPointerMove={event => {
        if (input.current !== event.pointerId) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) cancel();
      }}
      onPointerUp={event => release(event.pointerId)}
      onPointerCancel={cancel}
      onLostPointerCapture={event => { if (input.current === event.pointerId) cancel(); }}
      onContextMenu={event => event.preventDefault()}
      onBlur={cancel}
      onKeyDown={event => {
        if (event.key === "Escape") cancel();
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) start(event.key);
      }}
      onKeyUp={event => release(event.key)}
      onClick={event => {
        // Assistive activation without a physical press has no down/up events.
        if (event.detail === 0 && input.current === undefined) onReturn();
      }}
    >
      <span aria-hidden>← Universet</span>
      {state === "hint" && <span aria-hidden className="return-hint">Hold inne</span>}
      {state === "holding" && <span aria-hidden className="return-progress" style={{ animationDuration: holdMs + "ms" }} />}
    </button>
  );
}
