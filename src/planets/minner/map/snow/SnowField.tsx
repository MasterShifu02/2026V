import { names } from "../../../../app/profile";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { getSave, updateSave, useGameSave } from "../../../../shared/storage/gameSave";
import { smooth } from "../../../../universe/travel/light";
import type { CatSprites } from "../cat";
import { allParts } from "../snowman";
import type { useMapSounds } from "../useMapSounds";
import { distance, type Point } from "../world";
import { danceSounds, finaleEnd, revealTime } from "./dance";
import { flurries, powder } from "./field";
import { liftDuration } from "./lift";
import { between, layout, Rolling, site, stackTarget } from "./rolling";
import { assembly, dropTime, dressScene, needHelp, restTime, pieceNames, rollScene, type MovingPart } from "./scene";
import "./snow-field.css";

type Props = {
  sprites: CatSprites;
  sound: ReturnType<typeof useMapSounds>;
  close: () => void;
};
type Gesture = { id: number; start: Point; index?: number; offset?: Point; moved: boolean };

export function SnowField({ sprites, sound, close }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ball = useRef<HTMLButtonElement>(null);
  const gesture = useRef<Gesture>();
  const drag = useRef<MovingPart>();
  const flight = useRef<MovingPart & { start: number }>();
  const stack = useRef(-1);
  const { snowman: stage, rabbitFed, carrot, snowParts: parts } = useGameSave().minner;
  const [field, setField] = useState(() => layout(window.innerWidth, window.innerHeight));
  const [roll] = useState(() => new Rolling(field, Math.min(2, stage), getSave().minner.snowRoll));
  const [full, setFull] = useState(roll.full);
  const [missing, setMissing] = useState(false);
  const [ready, setReady] = useState(false);
  const waiting = stage > 0 && stage < 4 && !rabbitFed;
  const rolling = stage < 3 && !waiting;
  const carried = carrot === "carried";
  const { targets, loose, bubble } = assembly(field);

  useLayoutEffect(() => {
    const surface = canvas.current!;
    const observer = new ResizeObserver(() => {
      if (!surface.clientHeight || !surface.clientWidth) return;
      const next = layout(surface.clientWidth, surface.clientHeight);
      roll.resize(next);
      setField(next);
    });
    observer.observe(surface);
    return () => observer.disconnect();
  }, [roll]);

  useEffect(() => {
    if (!missing) return;
    const id = window.setTimeout(() => setMissing(false), 2600);
    return () => clearTimeout(id);
  }, [missing]);

  useEffect(() => {
    const keyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const cancel = () => {
      gesture.current = drag.current = undefined;
      roll.release();
    };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [roll, close]);

  // Save distance in small checkpoints, including a full ball waiting to be stacked.
  useEffect(() => {
    if (!rolling) return;
    return () => {
      if (getSave().minner.snowman === stage) updateSave({ minner: { snowRoll: Math.floor(roll.progress) } });
    };
  }, [roll, rolling, stage]);

  const place = useCallback((index: number) => {
    const save = getSave().minner;
    if (!save.power || !save.rabbitFed || save.snowman !== 3 || save.snowParts & (1 << index)) return;
    if (index === 6) {
      if (save.snowParts !== allParts) return;
      if (save.carrot !== "carried") {
        setMissing(true);
        sound("snow");
        return;
      }
      updateSave({ minner: { snowman: 4, carrot: "bag" } });
      sound("reveal");
    } else {
      updateSave({ minner: { snowParts: save.snowParts | (1 << index) } });
      sound([392, 440, 494, 587, 659, 784][index]);
    }
  }, [sound]);

  const age = useRef(0);
  useLayoutEffect(() => {
    const surface = canvas.current!;
    const c = surface.getContext("2d")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const background = powder(field);
    const { w, h } = field;
    const { targets } = assembly(field);
    let frame = 0;
    let last = performance.now();
    let checkpoint = getSave().minner.snowRoll;
    function tick(now: number, initial = false) {
      frame = requestAnimationFrame(tick);
      const idle = waiting || (ready && !flight.current && !drag.current);
      if (!initial && (document.hidden || now - last < (idle ? 40 : 15))) return;
      const dt = Math.min(.06, (now - last) / 1000);
      last = now;
      age.current += dt;
      const t = motion.matches ? 0 : age.current;
      c.imageSmoothingEnabled = false;
      c.drawImage(background, 0, 0, surface.width, surface.height);
      c.save();
      c.scale(surface.width / w, surface.height / h);
      if (waiting) {
        needHelp(c, roll, sprites, motion.matches ? 0 : Math.max(.001, t));
        if (!ready && (motion.matches || t >= restTime)) setReady(true);
        if (t && ((t >= .22 && t - dt < .22) || (t >= 1.05 && t - dt < 1.05))) sound("packSnow");
      } else if (rolling) {
        if (stack.current < 0) {
          const event = roll.advance(dt);
          const progress = Math.floor(roll.progress);
          if (progress >= checkpoint + 10 || (progress === 100 && checkpoint < 100)) {
            checkpoint = progress;
            updateSave({ minner: { snowRoll: progress } });
          }
          if (event === "push") sound(roll.weight > .45 ? "packSnow" : "snow");
          if (event === "ready") {
            setFull(true);
            sound(880);
          }
          if (event === "stack") {
            stack.current = 0;
            sound("snow");
          }
        }
        if (stack.current >= 0) {
          stack.current = Math.min(1, stack.current + (motion.matches ? 1 : dt / (stage ? liftDuration : .85)));
          roll.gather(stack.current);
          if (stack.current >= 1) {
            const save = getSave().minner;
            if (stage === save.snowman && save.power && (!stage || save.rabbitFed)) {
              sound([523, 659, 784][stage]);
              updateSave({ minner: { snowman: stage + 1, snowRoll: 0 } });
            }
          }
        }
        rollScene(c, roll, sprites, t, stack.current);
        if (ball.current) {
          ball.current.style.left = roll.center.x / w * 100 + "%";
          ball.current.style.top = roll.center.y / h * 100 + "%";
          ball.current.style.width = 2 * roll.radius / w * 100 + "%";
          ball.current.style.height = 2 * roll.radius / h * 100 + "%";
        }
      } else {
        const elapsed = motion.matches ? 10 : age.current;
        if (stage === 4 && !motion.matches) {
          for (const [at, note] of danceSounds) {
            if (elapsed >= at + revealTime && elapsed - dt < at + revealTime) sound(note);
          }
        }
        let moving = drag.current;
        const part = flight.current;
        if (part) {
          const p = motion.matches ? 1 : smooth(0, 260, now - part.start);
          moving = { index: part.index, progress: p, point: between(part.point, targets[part.index], p) };
          moving.point.y -= Math.sin(p * Math.PI) * 22;
          if (p === 1) {
            flight.current = undefined;
            place(part.index);
          }
        }
        dressScene(c, field, roll.cat, sprites, t, elapsed, parts, carried, stage === 4, moving);
        if (stage === 3 && !ready && (parts || elapsed >= dropTime)) setReady(true);
        if (stage === 4 && age.current > (motion.matches ? .55 : revealTime + finaleEnd)) close();
      }
      flurries(c, field, motion.matches ? 0 : now / 1000);
      c.restore();
    }
    // Paint the hand-off frame before React exposes a fresh stage canvas.
    tick(last, true);
    return () => cancelAnimationFrame(frame);
  }, [field, roll, rolling, waiting, stage, parts, carried, sprites, sound, ready, close, place]);

  function point(e: PointerEvent) {
    const box = canvas.current!.getBoundingClientRect();
    return { x: (e.clientX - box.left) * field.w / box.width, y: (e.clientY - box.top) * field.h / box.height };
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || gesture.current || stack.current >= 0) return;
    const start = point(e);
    if (rolling && (roll.gathering || (e.target !== ball.current && distance(start, roll.center) > roll.radius + 5))) return;
    const item = (e.target as HTMLElement).dataset.piece;
    if (!rolling && item === undefined) return;
    const index = item === undefined ? undefined : Number(item);
    if (flight.current) {
      place(flight.current.index);
      flight.current = undefined;
    }
    const offset = rolling ? { x: roll.center.x - start.x, y: roll.center.y - start.y } : undefined;
    gesture.current = { id: e.pointerId, start, index, offset, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    const action = gesture.current;
    if (!action || e.pointerId !== action.id) return;
    const p = point(e);
    if (!action.moved && distance(action.start, p) < 7) return;
    action.moved = true;
    if (action.offset) roll.dragTo({ x: p.x + action.offset.x, y: p.y + action.offset.y });
    else if (action.index !== undefined && (action.index !== 6 || carried)) drag.current = { index: action.index, point: p };
  }
  function up(e: PointerEvent) {
    const action = gesture.current;
    if (!action || action.id !== e.pointerId) return;
    gesture.current = drag.current = undefined;
    if (rolling) {
      roll.release();
      if (e.type !== "pointercancel" && roll.full) {
        const p = point(e);
        const at = site(field);
        // The first ball establishes the site. Later balls can be dropped
        // anywhere on the pile, or tapped when full to call the helpers.
        if (!stage || !action.moved || (Math.abs(p.x - at.x) < 86 &&
          p.y > stackTarget(field, stage).y - 68 && p.y < at.y + 60)) roll.stack();
      }
      return;
    }
    if (e.type === "pointercancel" || action.index === undefined) return;
    let index = action.index;
    if (action.moved) {
      const p = point(e);
      // Either arm fits either shoulder, and the three coals are interchangeable.
      const group = (i: number) => i < 2 ? 0 : i >= 3 && i < 6 ? 3 : i;
      const nearest = targets.map((target, i) => ({ i, d: distance(p, target) }))
        .filter(({ i }) => group(i) === group(index) && !(parts & (1 << i))).sort((a, b) => a.d - b.d)[0];
      if (!nearest || nearest.d > 68) return;
      index = nearest.i;
    }
    if (index === 6 && !carried) return place(index);
    flight.current = { index, point: action.moved ? point(e) : loose[index], start: performance.now() };
  }
  const position = (p: Point) => ({ left: p.x / field.w * 100 + "%", top: p.y / field.h * 100 + "%" });
  return (
    <main className="winter snow-field" lang="nb" aria-label="Bygg Olaf">
      <div className="snow-field__play" data-waiting={waiting || undefined}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onLostPointerCapture={e => {
          if (gesture.current?.id !== e.pointerId) return;
          roll.release();
          gesture.current = drag.current = undefined;
        }}>
        <canvas ref={canvas} width={Math.round(field.w)} height={Math.round(field.h)} aria-hidden />
        {rolling && <button ref={ball} className="snow-field__spot snow-field__ball" type="button"
          aria-label={full ? "Stable snøballen" : "Rull snøballen"}
          onClick={e => { if (!e.detail && full) roll.stack(); }} />}
        {ready && !waiting && stage === 3 && pieceNames.map((name, i) => (i === 6) === (parts === allParts) && !(parts & (1 << i)) && (
          <span key={name}>
            <button type="button" data-piece={i} className={i === 6 ? "snow-field__spot" : "snow-field__spot snow-field__target"} style={{ ...position(targets[i]), width: i < 2 ? "min(19vw, 15vh)" : undefined }}
              aria-label={name} onClick={e => { if (!e.detail) place(i); }} />
            {(i !== 6 || carried) && <button type="button" data-piece={i} className="snow-field__spot" style={position(loose[i])}
              aria-label={"Sett på " + name.toLowerCase()} onClick={e => { if (!e.detail) place(i); }} />}
          </span>
        ))}
      </div>
      {stage === 4 && <span className="winter__voice" role="status">Olaf danser og bukker. {names.pet} får en messingnøkkel og Snøstjerne av Minner.</span>}
      {waiting && ready && (
        <div className="snow-field__hint">
          <div role="status">
            <strong>Det er for tungt for {names.pet} alene.</strong>
            <span>Se etter noen som kan hjelpe til med å dytte.</span>
          </div>
          <button type="button" onClick={close}>Til hagen</button>
        </div>
      )}
      {missing && !carried && <span className="winter__missing winter__nose" role="status" style={position(bubble)}>Mangler nese</span>}
      <button type="button" className="snow-field__close" onClick={close} aria-label="Tilbake til hagen">×</button>
    </main>
  );
}
