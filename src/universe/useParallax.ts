import { useEffect, useRef, type PointerEvent } from "react";

export function useParallax() {
  const sceneRef = useRef<HTMLElement>(null);
  const target = useRef({ x: 0, y: 0 });

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    target.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 20,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 14
    };
  }

  function reset() {
    target.current = { x: 0, y: 0 };
  }

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    let x = 0;
    let y = 0;
    let frame: number;
    function tick() {
      x += (target.current.x - x) * 0.12;
      y += (target.current.y - y) * 0.12;

      scene?.style.setProperty("--parallax-x", `${x.toFixed(2)}px`);
      scene?.style.setProperty("--parallax-y", `${y.toFixed(2)}px`);
      frame = window.requestAnimationFrame(tick);
    }

    tick();
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return { ref: sceneRef, onPointerMove, onPointerLeave: reset, onPointerCancel: reset };
}
