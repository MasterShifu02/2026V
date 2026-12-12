import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { withBase } from "../../../shared/basePath";
import { useSessionFlag } from "../../../shared/useSessionFlag";
import { Camera } from "./camera";
import { drawCat, type CatSprites } from "./cat";
import { giftLayer, giftPainter } from "./gift/drawGift";
import { GiftControls } from "./gift/GiftControls";
import { GiftLetter } from "./gift/GiftLetter";
import { useGift } from "./gift/useGift";
import { drawMiniature } from "./miniature";
import { isRolling } from "./petting";
import { drawTrain, onTrain, passenger, trainAngle, tripDuration } from "./train";
import { Visit, type Panel } from "./Visit";
import { directions, Walk } from "./walk";
import { drawGarland, drawLights, drawSnow, drawTarget } from "./weather";
import { bed, nearby, placeIds, places, start, world, type Place, type Point } from "./world";
import "./winter.css";

const background = withBase("/images/worlds/minner/winter.webp");
const closedStump = withBase("/images/worlds/minner/stump-closed.webp");
const xPercent = (x: number) => (x / world.width * 100) + "%";
const yPercent = (y: number) => (y / world.height * 100) + "%";
const center = world.width / 2;

function location(event: MouseEvent<HTMLCanvasElement>): Point {
  const rect = event.currentTarget.getBoundingClientRect();
  const scale = world.height / rect.height;
  return {
    x: center + (event.clientX - rect.left - rect.width / 2) * scale,
    y: (event.clientY - rect.top) * scale
  };
}

export default function WinterMap({ onLanding }: { onLanding?: (target: HTMLElement | null) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const landscape = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const detail = useRef<HTMLCanvasElement>(null);
  const catButton = useRef<HTMLButtonElement>(null);
  const [walk] = useState(() => new Walk());
  const { gift, tap, reading, read, close, finishZoom } = useGift(walk);
  const scene = useRef(gift);
  const [bedHidden, setBedHidden] = useState(false);
  const [sprites, setSprites] = useState<CatSprites>();
  const ready = !!sprites;
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState(true);
  const [near, setNear] = useState<Place>();
  const [panel, setPanel] = useState<Panel>();
  const [hidden, setHidden] = useState<Place[]>([]);
  const [decorated, decorate] = useSessionFlag("ani_minner_house_lights");
  const [hasKey, takeKey] = useSessionFlag("ani_minner_music_box_key", "granted");
  const [unlocked, unlock] = useSessionFlag("ani_minner_music_box_unlocked");
  const [trip, setTrip] = useState<"ride" | "alone">();
  const riding = trip === "ride";
  const awake = ready && gift.phase === "awake";
  const elapsed = useRef(tripDuration);
  const blocked = useRef<Point & { until: number }>();

  useEffect(() => {
    if (!onLanding) return;
    if (failed) onLanding(null);
    else if (ready) onLanding(stage.current!.querySelector(".winter__gift"));
  }, [ready, failed, onLanding]);

  useLayoutEffect(() => {
    // Keep one camera and animation loop through all five taps.
    scene.current = gift;
    if (gift.phase === "awake" && document.activeElement === document.body) {
      catButton.current?.focus({ preventScroll: true });
    }
  }, [gift]);

  useEffect(() => {
    let active = true;
    const freia = { sit: new Image(), walk: new Image(), roll: new Image(), sleep: new Image() };
    freia.sit.src = withBase("/images/worlds/minner/freia-sit.webp");
    freia.walk.src = withBase("/images/worlds/minner/freia-walk.webp");
    freia.roll.src = withBase("/images/worlds/minner/freia-roll.webp");
    freia.sleep.src = withBase("/images/worlds/minner/freia-sleep.webp");
    Promise.all([landscape.current!, ...Object.values(freia)].map(image => image.decode())).then(
      () => { if (active) setSprites(freia); },
      () => { if (active) setFailed(true); }
    );
    return () => { active = false; };
  }, []);

  const pet = useCallback(() => {
    walk.pet(performance.now() / 1000);
    setHint(false);
  }, [walk]);

  const finishTrip = useCallback(() => {
    elapsed.current = tripDuration;
    setTrip(undefined);
  }, []);

  const visit = useCallback((id: Panel) => {
    walk.stop();
    setHint(false);
    if (id === "house") takeKey();
    setPanel(id);
  }, [walk, takeKey]);

  function walkToVisit(id: Place) {
    setPanel(undefined);
    walk.go(places[id].stop, id, () => visit(id));
  }

  function select(id: Place) {
    if (nearby(walk.position) === id) {
      visit(id);
    } else {
      setHint(false);
      walk.go(places[id].stop, id);
    }
  }

  function clickMap(event: MouseEvent<HTMLCanvasElement>) {
    if (!awake || riding || reading) return;
    const point = location(event);
    if (onTrain(point, trainAngle(elapsed.current))) return select("train");
    if (walk.go(point)) {
      setHint(false);
      blocked.current = undefined;
    } else {
      blocked.current = { ...point, until: performance.now() + 550 };
    }
  }

  useEffect(() => {
    if (!awake || panel || reading) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (riding) {
        if (event.key === "Escape") finishTrip();
        return;
      }
      if (directions[event.code]) {
        event.preventDefault();
        setHint(false);
        walk.keys.add(event.code);
      } else if (event.code === "KeyK" && !event.repeat) {
        pet();
      } else if (event.code === "KeyE" && !event.repeat) {
        const id = nearby(walk.position);
        if (id) visit(id);
      } else if (event.key === "Escape") walk.stop();
    };
    const keyup = (event: KeyboardEvent) => walk.keys.delete(event.code);
    const release = () => walk.keys.clear();
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", release);
      release();
    };
  }, [awake, panel, reading, visit, walk, riding, finishTrip, pet]);

  useEffect(() => {
    if (!sprites) return;
    const board = stage.current!;
    const surface = canvas.current!;
    const c = surface.getContext("2d");
    const pen = detail.current!.getContext("2d");
    if (!c || !pen) {
      setFailed(true);
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paintGift = giftPainter(pen, sprites);
    let halfWidth = center;
    let margin = 0;
    let resized = true;
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!height) return;
      const visible = width * world.height / height;
      halfWidth = Math.min(center, visible / 2);
      // Extend the snow layer into the forest, without stretching the walkable map.
      margin = Math.max(0, Math.ceil((visible - world.width) / 2));
      surface.width = world.width + 2 * margin;
      c.translate(margin, 0);
      resized = true;
    });
    resize.observe(board.parentElement!);
    const camera = new Camera();
    let lastBedHidden: boolean | undefined;
    let previous = performance.now();
    let frameId: number;
    let lastNear: Place | undefined;
    let lastHidden: Place[] | undefined;

    function updateCamera(dt: number, followX: number, time: number) {
      if (!camera.update(scene.current, halfWidth, followX, time, dt, resized || motion.matches)) return;
      resized = false;
      board.style.transformOrigin = xPercent(camera.x) + " 100%";
      board.style.transform = "translateX(" + xPercent(-camera.x) + ") scale(" + camera.zoom + ")";
      const away = Math.abs(camera.x - bed.x) > halfWidth - 35;
      if (away !== lastBedHidden) {
        lastBedHidden = away;
        setBedHidden(away);
      }
      const offscreen = placeIds.filter(id => {
        const { hit } = places[id];
        return Math.abs(hit.x + hit.width / 2 - camera.x) > halfWidth - 32;
      });
      if (offscreen.join() !== lastHidden?.join()) {
        lastHidden = offscreen;
        setHidden(offscreen);
      }
    }

    const frame = (now: number) => {
      frameId = requestAnimationFrame(frame);
      const free = scene.current.phase === "awake";
      const busy = (!free && now / 1000 - scene.current.since < 1.6) || walk.keys.size || walk.path.length || elapsed.current < tripDuration;
      if (now - previous < (busy ? 14 : 30)) return;
      const dt = Math.min(.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      const time = now / 1000;
      const animation = motion.matches ? 0 : time;
      if (free) walk.advance(dt, time);
      if (elapsed.current < tripDuration) {
        elapsed.current = Math.min(tripDuration, elapsed.current + dt);
        if (elapsed.current === tripDuration) finishTrip();
      }
      const close = walk.path.length ? undefined : nearby(walk.position);
      if (lastNear !== close) {
        lastNear = close;
        setNear(close);
      }
      const rider = riding ? passenger(elapsed.current, walk.position, motion.matches) : undefined;
      updateCamera(dt, rider?.position.x ?? walk.position.x, time);
      if (catButton.current) {
        catButton.current.toggleAttribute("data-rolling", isRolling(walk.petting, time));
        catButton.current.style.left = xPercent(walk.position.x);
        catButton.current.style.top = yPercent(walk.position.y - 42);
      }
      c.clearRect(-margin, 0, surface.width, world.height);
      if (unlocked) drawMiniature(c);
      drawLights(c, animation);
      if (decorated) drawGarland(c, animation);
      drawTrain(c, trainAngle(elapsed.current), animation);
      const goal = walk.path[walk.path.length - 1];
      if (goal) drawTarget(c, goal, animation);
      if (blocked.current && blocked.current.until > now) drawTarget(c, blocked.current, animation, true);
      paintGift(scene.current, time, animation);
      if (free) drawCat(c, sprites, walk, time, animation, rider);
      drawSnow(c, animation, margin);
      if (!free && camera.zoom === 1) finishZoom(scene.current, time);
    };
    frameId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(frameId);
      resize.disconnect();
    };
  }, [sprites, walk, riding, finishTrip, finishZoom, decorated, unlocked]);

  return (
    <main className="minner winter" aria-label="Vinterkartet på Minner" lang="nb" data-landing={onLanding ? "" : undefined}>
      <div className="winter__stage" ref={stage} style={{ opacity: ready ? 1 : 0, pointerEvents: ready ? "auto" : "none" }}>
        <img ref={landscape} className="winter__landscape" src={background} alt="" draggable={false} />
        {!unlocked && <img className="winter__stump" src={closedStump} alt="" draggable={false}
          style={{ left: xPercent(1088), top: yPercent(368), width: xPercent(264), height: yPercent(304) }} />}
        <canvas ref={detail} aria-hidden width={giftLayer.width * giftLayer.scale} height={giftLayer.height * giftLayer.scale}
          style={{ left: xPercent(giftLayer.x), top: yPercent(giftLayer.y), pointerEvents: "none",
            width: xPercent(giftLayer.width), height: yPercent(giftLayer.height) }} />
        <canvas ref={canvas} className="winter__world" width={world.width} height={world.height}
          aria-label={awake ? "Sibirkatten Freia på en snødekt sti rundt togbanen. Bruk piltastene eller trykk i snøen for å gå."
            : "En rød gave står i snøen på stien foran perrongen."}
          style={{ pointerEvents: awake && !riding ? "auto" : "none" }}
          onClick={clickMap}
          onMouseMove={event => {
            event.currentTarget.style.cursor = onTrain(location(event), trainAngle(elapsed.current)) ? "pointer" : "";
          }} />
        {ready && !riding && <GiftControls gift={gift} tap={tap} read={read} offscreen={awake && bedHidden} />}
        {awake && !riding && placeIds.map(id => {
          const { name, hit } = places[id];
          return (
            <button type="button" key={id} aria-label={name} className="winter__spot"
              tabIndex={hidden.includes(id) ? -1 : 0} aria-hidden={hidden.includes(id)}
              onClick={() => select(id)}
              style={{ left: xPercent(hit.x), top: yPercent(hit.y), width: xPercent(hit.width), height: yPercent(hit.height) }}>
              <span>{name}</span>
            </button>
          );
        })}
        {awake && !riding && <button type="button" ref={catButton} className="winter__cat"
          style={{ left: xPercent(walk.position.x), top: yPercent(walk.position.y - 42) }}
          aria-label="Klapp Freia" aria-keyshortcuts="K" onClick={pet} />}
      </div>
      {!ready && !failed && <p role="status">På vei til lysningen …</p>}
      {failed && <p role="alert">Kartet kunne ikke lastes. <button onClick={() => window.location.reload()}>Prøv igjen</button></p>}
      {reading && <GiftLetter close={close} />}
      {ready && !onLanding && !reading && (gift.phase === "wrapped" || gift.phase === "sleeping") && (
        <div key={gift.phase + gift.taps} className="winter__prompt winter__nudge" aria-hidden>
          <span>{gift.phase === "wrapped" ? gift.taps ? "Trykk igjen …" : "Trykk på gaven"
            : gift.taps ? "Én gang til …" : "Trykk for å vekke Freia"}</span>
        </div>
      )}
      {ready && riding && (
        <div className="winter__prompt" aria-live="polite">
          <button type="button" onClick={finishTrip}>Avslutt turen <kbd aria-hidden>Esc</kbd></button>
        </div>
      )}
      {awake && !riding && <>
        {bedHidden && <button type="button" className="winter__edge" aria-label="Gå tilbake til esken"
          style={{ top: "80%", [walk.position.x > bed.x ? "left" : "right"]: 8 }}
          onClick={() => { setHint(false); walk.go(start); }}>{walk.position.x > bed.x ? "‹ Esken" : "Esken ›"}</button>}
        {hidden.map(id => {
          const { hit, name } = places[id];
          const left = hit.x + hit.width / 2 < walk.position.x;
          return (
            <button type="button" className="winter__edge" aria-label={name} key={id}
              style={{ top: yPercent(hit.y + hit.height / 2), [left ? "left" : "right"]: 8 }}
              onClick={() => select(id)}>
              {left && "‹ "}{name}{!left && " ›"}
            </button>
          );
        })}
        <button type="button" aria-label="Slik spiller du" className="winter__help" onClick={() => visit("help")}>?</button>
        <div className="winter__prompt" aria-live="polite">
          {near ? (
            <button type="button" aria-keyshortcuts="E" onClick={() => visit(near)}>{places[near].action} <kbd aria-hidden>E</kbd></button>
          ) : hint && <span>Trykk i snøen for å gå med Freia</span>}
        </div>
        {panel && <Visit panel={panel} running={!!trip} onSolved={decorate} box={{ hasKey, unlocked, unlock }}
          close={() => setPanel(undefined)} walkTo={walkToVisit} depart={ride => {
            elapsed.current = 0;
            setTrip(ride ? "ride" : "alone");
            setPanel(undefined);
          }} />}
      </>}
    </main>
  );
}
