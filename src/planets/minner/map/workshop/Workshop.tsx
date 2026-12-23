import { personalize } from "../../../../app/profile";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { withBase } from "../../../../shared/basePath";
import { getSave, updateSave, useGameSave } from "../../../../shared/storage/gameSave";
import { HouseKey } from "../../activities/HouseKey";
import { PhotoPuzzle } from "../../activities/PhotoPuzzle";
import { drawCat, type CatSprites } from "../cat";
import { directions } from "../walk";
import type { useMapSounds } from "../useMapSounds";
import { drawTarget } from "../weather";
import { drawer, enterWorkshop, entrance, furnishings, glitterBox, nearest, room, withJacket, type Furnishing } from "./floor";
import { drawKeepsakes } from "./keepsakes";
import { roomLights, type Reaction } from "./atmosphere";
import { Yarn } from "./yarn";
import { WorkshopJump } from "./jump";
import { Glitter } from "./glitter";
import { createMilkBowl, drawDrinking } from "./milk";
import { useMilk } from "./useMilk";
import { useWorkshopVoice } from "./useWorkshopVoice";
import { Slippers } from "./slippers";
import { fire } from "./hearth";
import { Deck, openingRecord, RecordMenu, useRecords } from "./Records";
import { Journal } from "./journal/Journal";
import { SnowGlobe } from "./globe/SnowGlobe";
import { Telescope } from "./telescope/Telescope";
import "./workshop.css";

const background = withBase("/images/worlds/minner/workshop.webp");
const horizontal = (x: number) => x / room.width * 100 + "%";
const vertical = (y: number) => y / room.height * 100 + "%";

type Props = {
  sprites: CatSprites;
  sound: ReturnType<typeof useMapSounds>;
  leave: () => void;
};

function Workbench({ back }: { back: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog className="visit visit--house" ref={ref} onCancel={back} aria-labelledby="visit-title"
      onClick={event => { if (event.target === event.currentTarget) back(); }}>
      <div className="visit__inside">
        <button type="button" className="visit__close" aria-label="Lukk" onClick={back}>×</button>
        <PhotoPuzzle />
      </div>
    </dialog>
  );
}

// Follow Freia at the edges, leaving the camera free for touch panning at rest.
function follow(offset: number, visible: number, position: number) {
  const edge = visible * .28;
  return Math.max(position - visible + edge, Math.min(offset, position - edge));
}

// Keep the chosen object and Freia's stopping point together on a phone.
// When the player has already panned to the object, let Freia walk into view.
function frameObject(view: HTMLElement, item: Furnishing) {
  const [x, , w] = item.rect;
  const scale = view.scrollWidth / room.width;
  // The hint above the drawer and globe needs more room than the tap target.
  const center = (x + w / 2) * scale;
  const margin = item === drawer || item.id === "globe" ? 108 : 0;
  const left = Math.min(Math.min(x, item.stop.x - 50) * scale, center - margin);
  const right = Math.max(Math.max(x + w + (item === glitterBox ? 24 : 0), item.stop.x + 50) * scale, center + margin);
  view.scrollLeft = Math.max(right - view.clientWidth, Math.min(left, view.scrollLeft));
}

export function Workshop({ sprites, sound, leave }: Props) {
  const view = useRef<HTMLElement>(null);
  const art = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cat = useRef<HTMLButtonElement>(null);
  const ball = useRef<HTMLButtonElement>(null);
  const [yarn] = useState(() => new Yarn());
  const [jump] = useState(() => new WorkshopJump());
  const [destination, setDestination] = useState<WorkshopJump["destination"]>();
  const reaction = useRef<Reaction>();
  const [walk] = useState(enterWorkshop);
  const [reading, setReading] = useState<"journal" | "puzzle" | "globe" | "telescope">();
  const closeReading = useCallback(() => setReading(undefined), []);
  const [records, setRecords] = useState(false);
  const player = useRecords();
  const { jacketClue, key, hearthLit, carrot, snowman, drawerUnlocked, globeAwake } = useGameSave().minner;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [melkerull, setMelkerull] = useState<HTMLImageElement>();
  const [slippers] = useState(() => new Slippers());
  const { audio, playing, side, toggle } = player;
  const { drinking, started, startDrinking, stopDrinking, prepareMilk } = useMilk(audio);
  const { prepare: prepareMorning, start: playMorning, stop: stopMorning } =
    useWorkshopVoice(audio, "good-morning.m4a", 2500);
  const returnToFloor = useCallback(() => {
    if (jump.returnToFloor() === "bed") prepareMorning();
  }, [jump, prepareMorning]);
  useEffect(() => {
    if (hearthLit || !playing || side !== openingRecord) return;
    slippers.start(view.current!);
    updateSave({ minner: { hearthLit: true } });
  }, [hearthLit, playing, side, slippers]);
  const items = jacketClue && !key ? withJacket : furnishings;
  const [missing, setMissing] = useState<Furnishing>();
  useEffect(() => {
    if (!missing) return;
    const timer = setTimeout(() => setMissing(undefined), 2400);
    return () => clearTimeout(timer);
  }, [missing]);
  const [foundKey, setFoundKey] = useState(false);
  const [near, setNear] = useState<Furnishing>();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    const viewport = view.current!;
    const center = () => {
      viewport.scrollLeft = viewport.scrollWidth * walk.position.x / room.width - viewport.clientWidth / 2;
      viewport.scrollTop = viewport.scrollHeight * walk.position.y / room.height - viewport.clientHeight / 2;
      const item = nearest(walk.position, items);
      if (item?.id === "door") frameObject(viewport, glitterBox);
      if (item) frameObject(viewport, item);
    };
    const observer = new ResizeObserver(center);
    observer.observe(viewport);
    center();
    return () => observer.disconnect();
  }, [walk, items]);

  function pet() {
    stopDrinking();
    if (jump.active) return returnToFloor();
    yarn.cancel();
    walk.pet(performance.now() / 1000);
    sound("purr");
  }

  function examine(item: Furnishing) {
    if (item.id !== "milk") stopDrinking();
    setMissing(undefined);
    yarn.cancel();
    walk.stop();
    if (jump.active) {
      returnToFloor();
      if (item.id === jump.destination) return;
    }
    frameObject(view.current!, item);
    if (item.id === "milk") prepareMilk();
    // Keep play() in the original tap for iOS. Freia can walk up as the song starts.
    const firstPlay = item.id === "vinyl" && !hearthLit && !audio.src;
    if (firstPlay) toggle(openingRecord);
    walk.go(item.stop, undefined, () => {
      walk.stop();
      walk.facing = item.face;
      if (item.id === "milk" || item.id === "vinyl" || item.id === "telescope" || item.id === "bed") stopMorning();
      if (item.id === "milk") {
        startDrinking();
        return;
      }
      if (item.id === "bed" || item.id === "glitter") {
        jump.start(item.id);
        if (item.id === "bed") sound("purr");
        return;
      }
      if (item.id === "door") return leave();
      if (item.id === "jacket") {
        updateSave({ minner: { key: true } });
        setFoundKey(true);
        sound(784);
        return;
      }
      if ((item.id === "drawer" || item.id === "globe") && getSave().minner.snowman !== 4) {
        setMissing(item);
        sound(item.id === "drawer" ? "lock" : 523);
        reaction.current = { item, start: performance.now() / 1000 };
        return;
      }
      if (item.id === "drawer") {
        updateSave({ minner: { drawerUnlocked: true } });
        setDrawerOpen(open => !open);
        reaction.current = { item, start: performance.now() / 1000 };
        sound("lock");
        return;
      }
      if (item.id === "globe") {
        if (!getSave().minner.globeAwake) updateSave({ minner: { globeAwake: true } });
        reaction.current = { item, start: performance.now() / 1000 };
        sound("reveal");
        setReading("globe");
        return;
      }
      if (item.id === "vinyl") {
        if (!firstPlay) setRecords(true);
        return;
      }
      if (item.id === "puzzle" || item.id === "journal") {
        sound("paper");
        setReading(item.id);
        return;
      }
      sound(523);
      if (item.id === "telescope") {
        setReading("telescope");
        return;
      }
      reaction.current = { item, start: performance.now() / 1000 };
    });
  }

  function clickFloor(event: MouseEvent<HTMLCanvasElement>) {
    stopDrinking();
    returnToFloor();
    yarn.cancel();
    const bounds = event.currentTarget.getBoundingClientRect();
    walk.go({
      x: (event.clientX - bounds.left) * room.width / bounds.width,
      y: (event.clientY - bounds.top) * room.height / bounds.height
    });
  }

  useEffect(() => {
    if (!loaded || reading || records) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (directions[event.code] || event.code === "KeyE" || event.key === "Escape") slippers.releaseCamera();
      if (directions[event.code]) {
        event.preventDefault();
        stopDrinking();
        returnToFloor();
        yarn.cancel();
        walk.keys.add(event.code);
      } else if (event.code === "KeyK" && !event.repeat) pet();
      else if (event.code === "KeyE" && !event.repeat) {
        const item = nearest(walk.position, items);
        if (item) examine(item);
        else if (yarn.near(walk)) yarn.play(walk);
      } else if (event.key === "Escape") {
        stopDrinking();
        returnToFloor();
        yarn.cancel();
        walk.stop();
      }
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
  }, [loaded, reading, records, walk, leave, sound, yarn, jump, items, audio, toggle, hearthLit, slippers, startDrinking, stopDrinking, prepareMilk, returnToFloor, stopMorning]);

  useEffect(() => {
    if (!loaded || (reading && reading !== "globe")) return;
    const c = canvas.current!.getContext("2d")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lights = roomLights();
    const glitter = new Glitter();
    const drawMilkBowl = createMilkBowl();
    const viewport = view.current!;
    const button = cat.current!;
    const toy = ball.current!;
    const swatSound = () => sound("snow");
    let frameId: number;
    let previous = 0;
    let wasStill = false;
    let lastDrink: number | undefined;
    let last: Furnishing | undefined | null = null;
    const frame = (now: number) => {
      // Finish the snowflake's ascent, then suspend the room during the memory.
      if (reading === "globe" && !reaction.current) return;
      frameId = requestAnimationFrame(frame);
      if (now - previous < (walk.path.length || walk.keys.size || yarn.active || jump.jumping || slippers.active ? 14 : 40)) return;
      const time = now / 1000;
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 0;
      previous = now;
      const previousDestination = jump.destination;
      if (!previousDestination) walk.advance(dt, time);
      if (jump.active) {
        const inBox = jump.inBox;
        jump.advance(dt, motion.matches);
        if (!inBox && jump.inBox) {
          glitter.land(time);
          sound("reveal");
        }
        if (inBox && !jump.inBox) glitter.leave(time);
        if (!jump.active) walk.facing = "south";
      } else {
        yarn.advance(walk, dt, time, motion.matches, swatSound);
      }
      if (previousDestination !== jump.destination) {
        setDestination(jump.destination);
        if (previousDestination === "bed") playMorning();
      }
      const { x, y } = walk.position;
      slippers.advance(dt, motion.matches, viewport, room.width);
      if (y > 848 && Math.abs(x - entrance.x) < 85 && walk.keys.size && walk.facing === "south") {
        leave();
        return;
      }
      const item = walk.moving || walk.path.length ? undefined : nearest(walk.position, items);
      if (item !== last) {
        last = item;
        setNear(item);
      }
      if (reaction.current && time - reaction.current.start > 1.6) reaction.current = undefined;
      const still = motion.matches && previousDestination === jump.destination && !yarn.active && !reaction.current && !walk.moving && !walk.path.length &&
        time - (walk.petting?.last ?? -Infinity) > 3.3;
      if (still && wasStill && started.current === lastDrink) return;
      lastDrink = started.current;
      wasStill = still;
      const target = walk.path[walk.path.length - 1];
      if (walk.moving && !items.some(f => f.stop === target)) {
        const { scrollWidth, scrollHeight, clientWidth, clientHeight } = viewport;
        if (scrollWidth > clientWidth) viewport.scrollLeft = follow(viewport.scrollLeft, clientWidth, scrollWidth * x / room.width);
        if (scrollHeight > clientHeight) viewport.scrollTop = follow(viewport.scrollTop, clientHeight, scrollHeight * y / room.height);
      }
      const yarnPoint = yarn.visiblePosition(walk);
      if (yarn.playing && viewport.scrollWidth > viewport.clientWidth) {
        const scale = viewport.scrollWidth / room.width;
        const margin = 42 * scale;
        const edge = yarnPoint.x * scale;
        viewport.scrollLeft = Math.max(edge + margin - viewport.clientWidth,
          Math.min(edge - margin, viewport.scrollLeft));
      }
      toy.style.left = horizontal(yarnPoint.x);
      toy.style.top = vertical(yarnPoint.y);
      toy.style.setProperty("--spin", yarn.angle + "rad");
      toy.toggleAttribute("data-held", yarn.hugging);
      const animation = motion.matches ? 0 : time;
      c.clearRect(0, 0, room.width, room.height);
      lights(c, animation, reaction.current);
      if (snowman === 4) {
        drawKeepsakes(c, art.current!, animation, reaction.current, walk.position,
          drawerUnlocked, drawerOpen, globeAwake, melkerull);
      }
      if (hearthLit) fire(c, animation, slippers.fireAge);
      slippers.draw(c);
      glitter.drawBox(c, animation);
      const sipAge = lastDrink === undefined ? undefined : motion.matches ? .85 : Math.max(0, time - lastDrink);
      drawMilkBowl(c, sipAge);
      yarn.draw(c, yarnPoint);
      if (jump.active) {
        const center = jump.draw(c, sprites, motion.matches);
        if (center.cover) glitter.coverPaws(c);
        glitter.drawSparkles(c, animation, center, jump.inBox, false);
        button.style.left = horizontal(center.x);
        button.style.top = vertical(center.y);
      } else {
        button.style.left = horizontal(x);
        button.style.top = vertical(y - 42);
        if (target && !yarn.playing) drawTarget(c, target, animation);
        if (sipAge !== undefined) drawDrinking(c, sprites, sipAge);
        else drawCat(c, sprites, walk, time, animation, { carrying: carrot === "carried", swat: motion.matches ? undefined : yarn.swat });
        glitter.drawSparkles(c, animation, { x, y: y - 42 }, false, walk.moving);
      }
    };
    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [loaded, reading, walk, sprites, leave, sound, yarn, jump, items, hearthLit, slippers, carrot, snowman, drawerUnlocked, drawerOpen, globeAwake, melkerull, started, playMorning]);

  return (
    <main className="minner winter workshop" ref={view} lang="nb" aria-label={personalize("Adis verksted")} data-area="workshop"
      onPointerDownCapture={() => slippers.releaseCamera()} onWheel={() => slippers.releaseCamera()}>
      <div className="workshop__scene" data-jump={destination} data-drinking={drinking || undefined}>
        <img ref={art} key={attempt} className="workshop__art" src={background} draggable={false} alt=""
          onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
        {loaded && <>
          <span className="workshop__lamp-base" aria-hidden />
          <span className="workshop__led" aria-hidden />
          <Deck player={player} />
          <canvas ref={canvas} width={room.width} height={room.height} onClick={clickFloor}
            aria-label="Gå med piltastene eller trykk på gulvet. Bruk E ved en gjenstand. Dørmatta fører ut." />
          {items.map(item => {
            const [x, y, w, h] = item.rect;
            const height = item === drawer && drawerOpen ? h + 36 : h;
            return (
              <button key={item.id} type="button" className="workshop__item" data-item={item.id}
                data-near={near === item || undefined} aria-label={item.name}
                aria-expanded={item === drawer ? drawerOpen : undefined} onClick={() => examine(item)}
                style={{ left: horizontal(x + w / 2), top: vertical(y + height / 2), width: horizontal(w), height: vertical(height) }} />
            );
          })}
          <button type="button" className="winter__cat" ref={cat} aria-label={destination === "bed" ? personalize("Vekk Freia") : destination === "glitter" ? "Hopp ut av glitterboksen" : personalize("Klapp Freia")}
            aria-keyshortcuts="K" onClick={pet} style={{ left: horizontal(walk.position.x), top: vertical(walk.position.y - 42) }} />
          <button type="button" className="workshop__yarn" ref={ball} aria-label="Lek med garnnøstet"
            style={{ left: horizontal(yarn.position.x), top: vertical(yarn.position.y) }}
            aria-keyshortcuts="E" onClick={() => { stopDrinking(); returnToFloor(); yarn.play(walk); }} />
          {snowman === 4 && (
            <span className="workshop__melkerull" hidden={!drawerOpen || near !== drawer || !melkerull}
              style={{ left: horizontal(drawer.rect[0] + drawer.rect[2] / 2), top: vertical(drawer.rect[1]) }}>
              <img src={withBase("/images/worlds/minner/freia-melkerull-74g.webp")} alt="Freia Melkerull"
                draggable={false} onLoad={event => setMelkerull(event.currentTarget)} />
            </span>
          )}
          {missing && snowman !== 4 && (
            <span className="winter__missing" role="status"
              style={{ left: horizontal(missing.rect[0] + missing.rect[2] / 2), top: vertical(missing.rect[1]) }}>
              Her mangler det noe …
            </span>
          )}
          {foundKey && <HouseKey />}
        </>}
      </div>
      {failed && <button type="button" className="workshop__retry" onClick={() => {
        setFailed(false);
        setAttempt(n => n + 1);
      }}>Prøv å laste verkstedet igjen</button>}
      {reading === "puzzle" && <Workbench back={closeReading} />}
      {reading === "journal" && <Journal close={closeReading} turn={() => sound("paper")} />}
      {reading === "telescope" && <Telescope close={closeReading} sound={sound} record={audio} />}
      {reading === "globe" && <SnowGlobe art={art.current!} foreground={canvas.current!} close={closeReading} />}
      {records && <RecordMenu player={player} close={() => setRecords(false)} />}
    </main>
  );
}
