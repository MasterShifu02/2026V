import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { createMemory } from "./memory";
import "./globe.css";

type Props = {
  art: HTMLImageElement;
  foreground: HTMLCanvasElement;
  close: () => void;
};

type Memory = { paint: ReturnType<typeof createMemory>; duration: number };

export function SnowGlobe({ art, foreground, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [memory, setMemory] = useState<Memory>();
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(-1.05); // Let the snowflake reach the glass first.

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    let active = true;
    import("./memory").then(({ createMemory, duration }) => {
      if (active) setMemory({ paint: createMemory(art), duration });
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [art]);

  useEffect(() => {
    if (!memory) return;
    const screen = canvas.current!;
    const c = screen.getContext("2d")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    const paint = () => {
      if (elapsed.current < 0 || !screen.width || !screen.height) return;
      // With reduced motion dissolve between the glass, the railway and the whole planet.
      const t = elapsed.current;
      screen.style.opacity = String(Math.min(1, t * 2, (memory.duration - t) * 2));
      memory.paint(c, foreground, t, motion.matches);
    };
    const resize = () => {
      const { width, height } = screen.getBoundingClientRect();
      const scale = Math.min(devicePixelRatio, 1800 / Math.max(width, height));
      screen.width = Math.round(width * scale);
      screen.height = Math.round(height * scale);
      paint();
    };
    const tick = (now: number) => {
      if (previous && now - previous >= 32) {
        elapsed.current += (now - previous) / 1000;
        if (elapsed.current >= memory.duration) return close();
        paint();
        previous = now;
      }
      if (!previous) previous = now;
      frame = requestAnimationFrame(tick);
    };
    const playback = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(screen);
    document.addEventListener("visibilitychange", playback);
    motion.addEventListener("change", paint);
    playback();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", playback);
      motion.removeEventListener("change", paint);
    };
  }, [memory, foreground, paused, close]);

  return (
    <dialog className="snow-globe" ref={dialog} aria-label="Snøkulen" onCancel={close}>
      <canvas ref={canvas} role="img" aria-label="Et lys tennes ved Minneekspressen foran huset. Lysene sprer seg over Minner. Snøen smelter og planeten blir grønn. Når snøen kommer tilbake, slukner lysene ett etter ett. Bare lyset ved toget er igjen." />
      {failed && <p role="alert">Kunne ikke åpne minnet. Lukk snøkulen og prøv igjen.</p>}
      <div className="snow-globe__controls">
        {!failed && <button type="button" aria-label={paused ? "Fortsett" : "Pause"}
          onClick={() => setPaused(value => !value)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M4 2 16 9 4 16Z" : "M4 2h3v14H4zM11 2h3v14h-3z"} />
          </svg>
        </button>}
        <button type="button" aria-label="Lukk" onClick={close}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M3 3 15 15M3 15 15 3" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
