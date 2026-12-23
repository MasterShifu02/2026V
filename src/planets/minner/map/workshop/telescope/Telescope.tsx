import { useContext, useLayoutEffect, useRef } from "react";
import { withBase } from "../../../../../shared/basePath";
import { getSave, useGameSave } from "../../../../../shared/storage/gameSave";
import { SoundtrackContext } from "../../../../usePlanetMusic";
import { directions } from "../../walk";
import { useWorkshopVoice } from "../useWorkshopVoice";
import { aim, createSky, diameter, home } from "./sky";
import { canoe, createCanoe, crossing, firstStroke, strokePeriod, voyage } from "./canoe";
import { focus } from "./constellation";
import { drawFestival, festival, festivalDuration, festivalScene, stillFestival } from "./festival";
import { startPerformance } from "./performance";
import { countAt, countScene, drawTwelve, countDuration, notes, stillTwelve, twelve } from "./twelve";
import "./telescope.css";

type Props = {
  close: () => void;
  sound: (cue: "paddle" | "reveal" | number) => void;
  record: HTMLAudioElement;
};

export function Telescope({ close, sound, record }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const boats = useRef<HTMLButtonElement>(null);
  const clock = useRef<HTMLButtonElement>(null);
  const concert = useRef<HTMLButtonElement>(null);
  const recording = useRef<HTMLAudioElement>(null);
  const interrupt = useContext(SoundtrackContext);
  const { paused } = useGameSave().settings;
  const { prepare, start: playVoice, stop: stopVoice, started } = useWorkshopVoice(record, "twelve.m4a", 1600);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const screen = canvas.current!;
    const glass = screen.parentElement!;
    const canoeButton = boats.current!;
    const twelveButton = clock.current!;
    const festivalButton = concert.current!;
    const song = recording.current!;
    const targets = [canoeButton, twelveButton, festivalButton];
    const events = new AbortController();
    const { signal } = events;
    element.showModal();
    screen.focus({ preventScroll: true });
    const c = screen.getContext("2d")!;
    const paint = createSky();
    const drawCanoe = createCanoe();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const keys = new Set<string>();
    let center = home;
    let drag: { id: number; x: number; y: number } | undefined;
    let frame = 0, previous = 0, time = 0;
    let active: { button: HTMLButtonElement; start: number } | undefined;
    let stopSong: (() => void) | undefined;
    let nearest: HTMLButtonElement | undefined;
    let nextStroke = firstStroke;
    let lastCount = 0;
    let dragged = false;

    function position(target: HTMLButtonElement, scene: typeof home, clarity: number) {
      const visible = active ? active.button === target : clarity >= .5;
      if (!visible && document.activeElement === target) screen.focus({ preventScroll: true });
      if (target.hidden === visible) target.hidden = !visible;
      if (visible) {
        target.style.left = scene.x * 100 / diameter + "%";
        target.style.top = scene.y * 100 / diameter + "%";
      }
      const pressed = String(active?.button === target);
      if (target.getAttribute("aria-pressed") !== pressed) target.setAttribute("aria-pressed", pressed);
    }
    function stop() {
      stopVoice();
      stopSong?.();
      stopSong = undefined;
      active = undefined;
    }
    function elapsed(button: HTMLButtonElement, duration: number, still: number) {
      if (active?.button !== button) return 0;
      if (motion.matches) return still;
      const age = time - active.start;
      if (age < duration) return age;
      stop();
      return 0;
    }
    function draw() {
      // Let the burst finish, then hold the stars until the last word.
      if (active?.button === twelveButton && started.current !== undefined) {
        active.start = Math.max(active.start, time - stillTwelve);
      }
      const countAge = elapsed(twelveButton, countDuration, stillTwelve);
      const boatAge = elapsed(canoeButton, crossing, 3.8);
      const concertAge = stopSong
        ? (motion.matches ? stillFestival : song.currentTime)
        : elapsed(festivalButton, festivalDuration, stillFestival);
      const numbers = countScene(center, countAge);
      const performance = festivalScene(center, concertAge);
      const scene = voyage(countAge ? numbers.camera : performance.camera, boatAge);
      const boatFocus = focus(center, canoe);
      const numberFocus = focus(center, twelve);
      const concertFocus = focus(center, festival);
      paint(c, scene.camera, time);
      if (!active || active.button === canoeButton) drawCanoe(c, scene, Math.max(boatFocus, scene.light), time, boatAge);
      if (!active || active.button === twelveButton) drawTwelve(c, numbers, numberFocus, time, countAge);
      if (!active || active.button === festivalButton) drawFestival(c, performance, concertFocus, time, concertAge);
      position(canoeButton, scene, boatFocus);
      position(twelveButton, numbers, numberFocus);
      position(festivalButton, performance, concertFocus);
      const best = Math.max(boatFocus, numberFocus, concertFocus);
      nearest = best < .5 ? undefined : best === boatFocus ? canoeButton : best === numberFocus ? twelveButton : festivalButton;
      if (boatAge >= nextStroke && nextStroke < 7 && !motion.matches) {
        sound("paddle");
        nextStroke += strokePeriod;
      }
      const n = countAt(countAge);
      if (n > lastCount) {
        if (!motion.matches) sound(notes[n - 1]);
        if (n === 12 && !getSave().settings.paused) playVoice();
      }
      lastCount = n;
    }
    function activate(this: HTMLButtonElement, e: MouseEvent) {
      if (e.detail && dragged) return;
      keys.clear();
      nextStroke = firstStroke;
      if (active) {
        stop();
      } else {
        active = { button: this, start: time };
        if (this === twelveButton) prepare();
        if (this === festivalButton) {
          stopSong = startPerformance(song, record, interrupt, () => {
            stop();
            draw();
          }, seconds => {
            // If the audio cannot play, continue the same scene silently.
            stopSong = undefined;
            active = { button: festivalButton, start: time - seconds };
            draw();
          });
        }
      }
      draw();
    }
    function pan(dx: number, dy: number) {
      stop();
      center = aim(center.x + dx, center.y + dy);
    }
    function tick(now: number) {
      const moving = keys.size || drag || active;
      if (!previous || now - previous >= (moving ? 14 : 40)) {
        const dt = previous ? Math.min(.06, (now - previous) / 1000) : 0;
        previous = now;
        if (!motion.matches) time += dt;
        for (const key of keys) {
          const d = directions[key];
          pan(d.x * 165 * dt, d.y * 165 * dt);
        }
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function playback() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!document.hidden && (!motion.matches || keys.size)) frame = requestAnimationFrame(tick);
    }
    function down(e: PointerEvent) {
      if (e.button !== 0 || !e.isPrimary) return;
      dragged = false;
      (e.target as Element).setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    function move(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return;
      if (!dragged && Math.hypot(drag.x - e.clientX, drag.y - e.clientY) < 6) return;
      dragged = true;
      const scale = diameter / screen.getBoundingClientRect().width;
      pan((drag.x - e.clientX) * scale, (drag.y - e.clientY) * scale);
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (motion.matches) draw();
    }
    function release() {
      drag = undefined;
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const scale = e.deltaMode === 0 ? diameter / screen.clientWidth : 12;
      pan(e.deltaX * scale, e.deltaY * scale);
      if (motion.matches) draw();
    }
    function keydown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target === screen && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        if (!e.repeat) (active?.button ?? nearest)?.click();
        return;
      }
      if (e.code === "Home") {
        e.preventDefault();
        stop();
        center = home;
        draw();
      }
      const d = directions[e.code];
      if (!d) return;
      e.preventDefault();
      if (e.repeat) return;
      keys.add(e.code);
      pan(d.x * 5, d.y * 5);
      draw();
      if (motion.matches) playback();
    }
    function keyup(e: KeyboardEvent) {
      if (keys.delete(e.code) && motion.matches) playback();
    }
    function reset() {
      keys.clear();
      release();
      playback();
    }

    draw();
    playback();
    for (const target of targets) target.addEventListener("click", activate, { signal });
    glass.addEventListener("pointerdown", down, { signal });
    glass.addEventListener("pointermove", move, { signal });
    glass.addEventListener("lostpointercapture", release, { signal });
    glass.addEventListener("wheel", wheel, { passive: false, signal });
    element.addEventListener("keydown", keydown, { signal });
    element.addEventListener("keyup", keyup, { signal });
    window.addEventListener("blur", reset, { signal });
    document.addEventListener("visibilitychange", reset, { signal });
    motion.addEventListener("change", () => { draw(); playback(); }, { signal });
    return () => {
      cancelAnimationFrame(frame);
      events.abort();
      stop();
      element.close();
    };
  }, [sound, record, interrupt, prepare, playVoice, stopVoice, started]);

  return (
    <dialog className="telescope" ref={dialog} aria-label="Teleskopet" onCancel={close}>
      <div className="telescope__rim">
        <svg viewBox="0 0 400 400" aria-hidden="true" className="telescope__marks">
          <circle cx="200" cy="200" r="189" fill="none" stroke="#d6a664" strokeWidth="3"
            pathLength="120" strokeDasharray=".08 .92" />
          {Array.from({ length: 24 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 15} 200 200)`}>
              {i % 6 === 0
                ? <path d="M200 5L202 10 208 11 202 12 200 18 198 12 192 11 198 10Z" stroke="#492413" fill="#ffde94" />
                : <path d="M200 8V14" stroke="#efc583" strokeWidth=".9" />}
            </g>
          ))}
        </svg>
        <div className="telescope__glass">
          <canvas ref={canvas} width={diameter} height={diameter} tabIndex={0} role="img"
            aria-label="Stjernehimmelen over Minner. Dra eller bruk piltastene for å se deg rundt. Home viser de to stjernene igjen." />
          <button ref={boats} hidden type="button" className="telescope__constellation"
            aria-label="Kanoene" aria-pressed="false" />
          <button ref={clock} hidden type="button" className="telescope__constellation telescope__twelve"
            aria-label="Tallet 12" aria-pressed="false" />
          <button ref={concert} hidden type="button" className="telescope__constellation telescope__festival"
            aria-label="Olomouc (o)žije" aria-pressed="false" />
        </div>
      </div>
      <audio ref={recording} preload="none" muted={paused} src={withBase("/audio/worlds/minner/olomouc.m4a")} />
      <button type="button" className="telescope__close" aria-label="Lukk teleskopet" onClick={close}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
          <path d="M4 4L18 18M4 18L18 4" stroke="currentColor" strokeWidth="2.6" />
        </svg>
      </button>
    </dialog>
  );
}
