import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import { departure } from "./departure";

import type { Departure, Frame } from "./journey";
import { smooth } from "./light";
import { playJourney } from "./sound";
import "./travel.css";

type Landing = HTMLElement | null | undefined;

export function useTravel(navigate: (path: string) => void) {
  const [trip, setTrip] = useState<Departure>();
  const landing = useRef<Landing>();
  const onLanding = useCallback((node: HTMLElement | null) => {
    landing.current = node;
  }, []);
  const finish = useCallback(() => setTrip(undefined), []);

  useEffect(() => {
    window.addEventListener("popstate", finish);
    return () => window.removeEventListener("popstate", finish);
  }, [finish]);

  function depart(next: Departure) {
    landing.current = undefined;
    setTrip(next);
  }

  // The key keeps the same camera, clock and modal across the route change.
  const overlay = trip && (
    <Passage key="journey" trip={trip} landing={landing} navigate={navigate} finish={finish} />
  );
  return { depart, overlay, planet: trip?.planet, onLanding: trip ? onLanding : undefined };
}

type Props = {
  trip: Departure;
  landing: MutableRefObject<Landing>;
  navigate: (path: string) => void;
  finish: () => void;
};

function Passage({ trip, landing, navigate, finish }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const skip = useRef(false);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const canvas = surface.current!;
    const context = canvas.getContext("2d");
    const { journey } = trip;
    if (!context) {
      navigate(journey.path);
      finish();
      return;
    }
    const c = context;
    modal.showModal();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sky = trip.sky;
    const stop = playJourney(journey.sound, reduced);
    let changed = false;
    let frameId: number;
    let hold = 0;
    let w = 0,
      h = 0;
    const start = performance.now();
    const duration = reduced ? 1.05 : journey.duration;
    const waitAt = reduced ? 0.8 : journey.waitAt;
    // Long journeys may reach the clouds after the usual loading timeout.
    const waitLimit = Math.max(10, (waitAt ?? 0) + 3);

    function step(now: number) {
      const elapsed = Math.max(0, (now - start) / 1000);
      const direct = skip.current;
      if (!changed && (direct || elapsed >= (reduced ? 0.56 : 1.04))) {
        changed = true;
        navigate(journey.path);
      }
      // If the map is still unavailable, defer to its loading and retry controls.
      const waiting =
        journey.waitAt !== undefined && landing.current === undefined && elapsed < (direct ? 10 : waitLimit);
      if (waiting && waitAt !== undefined) hold = Math.max(0, elapsed - waitAt);
      const time = elapsed - hold;
      if (!waiting && (direct || time >= duration || landing.current === null)) {
        if (!direct && !reduced && (journey.waitAt === undefined || landing.current)) journey.onWatched?.();
        finish();
        return;
      }

      if (w !== window.innerWidth || h !== window.innerHeight) {
        w = window.innerWidth;
        h = window.innerHeight;
        const density = Math.min(devicePixelRatio, 2, Math.sqrt(2460000 / (w * h)));
        canvas.width = Math.round(w * density);
        canvas.height = Math.round(h * density);
        c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      }
      const frame: Frame = {
        c,
        w,
        h,
        time,
        elapsed,
        sky,
        target: landing.current?.getBoundingClientRect() ?? null
      };
      c.clearRect(0, 0, w, h);
      if (reduced || direct) {
        const opacity = direct ? 1 : smooth(0.4, 0.56, time) * smooth(1.05, 0.8, time);
        c.fillStyle = "rgba(17, 17, 17," + opacity + ")";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(223, 242, 255," + opacity * 0.62 + ")";
        for (let i = 0; i < 95; i++) {
          c.fillRect(((i * 137.36) % 1) * w, (i * 0.731 * h + elapsed * 11) % h, 1 + (i % 3), 1 + (i % 3));
        }
      } else if (time >= 0.64) {
        c.save();
        c.globalAlpha = smooth(0.64, 1, time);
        journey.paint(frame);
        c.restore();
      }
      if (!direct && elapsed < 1.6) departure(frame, trip.ticket, elapsed, reduced);
      frameId = requestAnimationFrame(step);
    }

    function requestSkip() {
      skip.current = true;
      stop();
    }
    modal.addEventListener("click", requestSkip);
    function cancel(event: Event) {
      event.preventDefault();
      requestSkip();
    }
    modal.addEventListener("cancel", cancel);
    frameId = requestAnimationFrame(step);
    return () => {
      stop();
      cancelAnimationFrame(frameId);
      modal.removeEventListener("click", requestSkip);
      modal.removeEventListener("cancel", cancel);
      modal.close();
    };
  }, [trip, landing, finish, navigate]);

  return (
    <dialog className="passage" ref={dialog} aria-label={"På vei til " + trip.planet.name} lang="nb">
      <button
        type="button"
        aria-label="Hopp over reisen"
        aria-keyshortcuts="Escape"
        onKeyDown={(event) => {
          if (event.repeat) event.preventDefault();
        }}
      >
        <canvas ref={surface} aria-hidden />
      </button>
    </dialog>
  );
}
