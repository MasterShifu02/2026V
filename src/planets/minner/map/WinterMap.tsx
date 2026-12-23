import { personalize, names, memories } from "../../../app/profile";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { withBase } from "../../../shared/basePath";
import { useForegroundAudio } from "../../usePlanetMusic";
import { drawOrnaments, ornamentsFor } from "../memories/ornaments";
import { TreeSpot } from "../memories/MemoryTree";
import { getSave, useGameSave, updateSave } from "../../../shared/storage/gameSave";
import { landscapeUrl, loadNight, stumpUrl, type Night } from "./night";
import { ignition, Railway } from "./railway";
import { railLight } from "./railLight";
import { useMapSounds } from "./useMapSounds";
import { clearingTarget, inForest } from "./forest/trail";
import { Camera } from "./camera";
import { BranchSnow } from "./branchSnow";
import { drawBranchSnow } from "./drawBranchSnow";
import { drawCat, drawFootprints, type CatSprites } from "./cat";
import { drawCrow } from "./crow";
import { FreiaIdle } from "./freiaIdle";
import { giftLayer, giftPainter } from "./gift/drawGift";
import { GiftControls } from "./gift/GiftControls";
import { GiftLetter } from "./gift/GiftLetter";
import { useGift } from "./gift/useGift";
import { Clockmaker } from "../activities/Clockmaker";
import { isRolling } from "./petting";
import { dropAt, feedingSpot, SnowRabbit, watchFrom } from "./rabbit/rabbit";
import { drawFeedingSpot, drawGreeting, drawRabbit } from "./rabbit/drawRabbit";
import { SnowField } from "./snow/SnowField";
import { allParts, drift, drawSnowman, noseBubble, snowActions, snowHeights, snowmanStop, type SnowAction } from "./snowman";
import { drawTrain, onTrain, passenger } from "./train";
import { Visit, type Panel } from "./Visit";
import { Workshop } from "./workshop/Workshop";
import { directions, Walk } from "./walk";
import { drawGarland, drawLights, drawSnow, drawTarget } from "./weather";
import { WinterWind } from "./wind";
import { bed, distance, nearby, placeIds, places, start, world, type Place, type Point } from "./world";
import "./winter.css";

const xPercent = (x: number) => (x / world.width * 100) + "%";
const yPercent = (y: number) => (y / world.height * 100) + "%";
const center = world.width / 2;
const canVisitOlaf = (powered: boolean, stage: number) => powered || stage === 4;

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
  const moonlight = useRef<HTMLCanvasElement>(null);
  const night = useRef<Night>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const detail = useRef<HTMLCanvasElement>(null);
  const catButton = useRef<HTMLButtonElement>(null);
  const [rabbit] = useState(() => new SnowRabbit());
  const crowTime = useRef(0);
  const building = useRef<SnowAction>();
  const [missingNose, setMissingNose] = useState(false);
  const dropped = useRef(-Infinity);
  const mapPaused = useRef(false);
  const mapVoice = useRef<HTMLSpanElement>(null);
  const [walk] = useState(() => new Walk());
  const [area, setArea] = useState<"garden" | "trail" | "lake">("garden");
  const away = area !== "garden";
  const [Forest, setForest] = useState<typeof import("./forest/ForestScene").default>();
  const departed = useRef(0);
  const sound = useMapSounds();
  const { gift, tap, reading, read, close, finishZoom } = useGift(walk, sound);
  const scene = useRef(gift);
  const [bedHidden, setBedHidden] = useState(false);
  const [sprites, setSprites] = useState<CatSprites & { winter: HTMLImageElement }>();
  const ready = !!sprites;
  const [failed, setFailed] = useState(false);
  const [forestError, setForestError] = useState(false);
  const [hint, setHint] = useState(true);
  const [near, setNear] = useState<Place>();
  const [panel, setPanel] = useState<Panel>();
  const [hidden, setHidden] = useState<Place[]>([]);
  const { minner, settings } = useGameSave();
  const { carrot, snowman, snowParts, decorated, key: hasKey, unlocked, power, stations } = minner;
  const ornaments = useMemo(() => ornamentsFor(stations), [stations]);
  const [railway] = useState(() => new Railway(power));
  const [phase, setPhase] = useState(railway.phase);
  const { powered, riding } = railway;
  const [trainVoice] = useState(() => new Audio());
  const watch = useForegroundAudio();
  useEffect(() => {
    const unwatch = watch(trainVoice);
    return () => {
      trainVoice.pause();
      unwatch();
    };
  }, [trainVoice, watch]);
  useEffect(() => {
    if (phase !== "ride" || settings.paused) trainVoice.pause();
  }, [phase, settings.paused, trainVoice]);
  const [snowField, setSnowField] = useState(false);
  const inside = (panel === "house" && powered) || snowField;
  const leaveSnow = useCallback(() => {
    setSnowField(false);
    if (getSave().minner.snowman === 4) setPanel("olaf");
  }, []);
  const closeVisit = useCallback(() => setPanel(undefined), []);
  const returnHome = useCallback(() => {
    sound("stopWind");
    if (railway.phase === "alone") {
      railway.advance((performance.now() - departed.current) / 1000, sound);
      setPhase(railway.phase);
    }
    setArea("garden");
  }, [railway, sound]);
  const awake = ready && gift.phase === "awake";
  const blocked = useRef<Point & { until: number }>();

  useLayoutEffect(() => {
    if (!awake || riding || away || snowField) rabbit.hide();
  }, [awake, riding, rabbit, away, snowField]);

  // The two scenes share Freia and the controls, never the render loops.
  useEffect(() => {
    if (!away || Forest) return;
    let active = true;
    import("./forest/ForestScene").then(module => {
      if (active) setForest(() => module.default);
    }).catch(() => {
      if (!active) return;
      walk.stop();
      walk.position = { ...start };
      setArea("garden");
      setForestError(true);
    });
    return () => { active = false; };
  }, [away, Forest, walk]);

  useLayoutEffect(() => {
    mapPaused.current = reading || !!panel;
  }, [panel, reading]);

  useEffect(() => {
    if (!onLanding) return;
    if (failed) onLanding(null);
    else if (ready && stage.current) onLanding(stage.current.querySelector(".winter__gift"));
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
    const freia = { winter: new Image(), sit: new Image(), walk: new Image(), roll: new Image(), sleep: new Image() };
    freia.winter.src = landscapeUrl;
    freia.sit.src = withBase("/images/worlds/minner/freia-sit.webp");
    freia.walk.src = withBase("/images/worlds/minner/freia-walk.webp");
    freia.roll.src = withBase("/images/worlds/minner/freia-roll.webp");
    freia.sleep.src = withBase("/images/worlds/minner/freia-sleep.webp");
    const images = Object.values(freia).map(image => image.decode());
    Promise.all([railway.powered ? undefined : loadNight(), ...images]).then(([dark]) => {
      if (!active) return;
      if (dark) night.current = dark;
      setSprites(freia);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [railway]);

  const pet = useCallback(() => {
    walk.pet(performance.now() / 1000);
    setHint(false);
  }, [walk]);

  const finishTrip = useCallback(() => {
    railway.stop();
    setPhase(railway.phase);
  }, [railway]);

  function depart(ride: boolean) {
    if (railway.powered) {
      railway.depart(ride);
      // Start on the original tap so mobile browsers allow the recording.
      const src = memories?.media.get("audio/freia-train.m4a");
      if (src && railway.phase === "ride" && !settings.paused) {
        trainVoice.src = src;
        void trainVoice.play().catch(() => trainVoice.pause());
      }
    } else {
      railway.startFirstLap();
      sound("start");
    }
    setPhase(railway.phase);
    setPanel(undefined);
  }

  const visit = useCallback((id: Panel) => {
    walk.stop();
    setHint(false);
    setPanel(id);
  }, [walk]);

  function select(id: Place) {
    if (nearby(walk.position) === id) {
      visit(id);
    } else {
      setHint(false);
      walk.go(places[id].stop, id);
    }
  }

  function buildSnowman() {
    setHint(false);
    blocked.current = undefined;
    walk.go(snowmanStop, undefined, () => {
      walk.facing = "east";
      const { snowman: stage, carrot, snowParts, rabbitFed, power } = getSave().minner;
      if (stage === 4) {
        building.current = { kind: "greet", age: 0 };
        sound(659);
      } else if (power && stage === 3 && snowParts === allParts && rabbitFed && carrot !== "carried") {
        setMissingNose(true);
        building.current = { kind: "missing", age: 0 };
        sound("snow");
      } else if (power) {
        walk.stop();
        setMissingNose(false);
        building.current = undefined;
        setSnowField(true);
      }
    });
  }

  function feed() {
    setHint(false);
    blocked.current = undefined;
    const watch = () => walk.go(watchFrom, undefined, () => { walk.facing = "west"; });
    if (carrot === "snow") {
      watch();
      return;
    }
    walk.go(dropAt, undefined, () => {
      if (getSave().minner.carrot !== "carried") return;
      walk.facing = "west";
      dropped.current = performance.now() / 1000;
      updateSave({ minner: { carrot: "snow" } });
      sound("snow");
      // Step away from the food, then turn to watch the edge of the woods.
      watch();
    });
  }

  function clickMap(event: MouseEvent<HTMLCanvasElement>) {
    if (!awake || riding || reading) return;
    const point = clearingTarget(location(event));
    if (onTrain(point, railway.angle)) return select("train");
    if (walk.go(point)) {
      setHint(false);
      blocked.current = undefined;
    } else {
      blocked.current = { ...point, until: performance.now() + 550 };
    }
  }

  useEffect(() => {
    if (!awake || panel || reading || snowField) return;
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
      } else if (event.code === "KeyK" && !event.repeat && !catButton.current?.disabled) {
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
  }, [awake, panel, reading, visit, walk, riding, finishTrip, pet, snowField]);

  useEffect(() => {
    if (!sprites || away || inside) return;
    if (night.current && moonlight.current) {
      moonlight.current.getContext("2d")!.drawImage(night.current.background, 0, 0);
    }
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
    const snow = new BranchSnow();
    const wind = new WinterWind();
    const freia = new FreiaIdle();
    let lastBedHidden: boolean | undefined;
    let previous = performance.now();
    let frameId: number;
    // Recompute the prompt when remounting the clearing.
    let lastNear: Place | undefined | null = null;
    let lastHidden: Place[] | undefined;

    function updateCamera(dt: number, followX: number, time: number) {
      const closeUp = railway.phase === "restoring" && railway.seconds < ignition && !motion.matches;
      if (!camera.update(scene.current, halfWidth, followX, time, dt, resized || motion.matches, closeUp)) return;
      resized = false;
      board.style.transformOrigin = xPercent(camera.x) + " 100%";
      board.style.transform = "translateX(" + xPercent(-camera.x) + ") scale(" + camera.zoom + ")";
      const offscreenBed = Math.abs(camera.x - bed.x) > halfWidth - 35;
      if (offscreenBed !== lastBedHidden) {
        lastBedHidden = offscreenBed;
        setBedHidden(offscreenBed);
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
      const busy = (!free && now / 1000 - scene.current.since < 1.6) || walk.keys.size || walk.path.length || railway.running;
      if (now - previous < (busy ? 14 : 30)) return;
      const dt = Math.min(.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      const time = now / 1000;
      const animation = motion.matches ? 0 : time;
      if (!motion.matches && (free || wind.strength)) wind.advance(dt);
      const breeze = motion.matches ? 0 : wind.strength;
      if (free) walk.advance(dt, time);
      if (free && inForest(walk.position)) {
        cancelAnimationFrame(frameId);
        departed.current = now;
        setForestError(false);
        setArea("trail");
        return;
      }
      const before = railway.phase;
      railway.advance(dt, sound);
      if (before !== railway.phase) {
        if (railway.phase === "awakening") {
          updateSave({ minner: { power: true } });
          walk.facing = "north";
        }
        setPhase(railway.phase);
      }
      const close = walk.path.length ? undefined : nearby(walk.position);
      if (lastNear !== close) {
        lastNear = close;
        setNear(close);
      }
      const rider = railway.riding && railway.phase !== "awakening" ? passenger(railway.elapsed, walk.position, motion.matches) : undefined;
      const bunny = free && !railway.riding ? rabbit : undefined;
      let canRest = false;
      if (!bunny || motion.matches) snow.drop = undefined;
      let food = getSave().minner;
      if (bunny && !mapPaused.current && !document.hidden) {
        const moving = walk.moving || isRolling(walk.petting, time) || time - (walk.petting?.last ?? -Infinity) < 1.8;
        const action = building.current;
        if (action) {
          action.age += dt;
          const presenting = action.kind === "greet";
          if ((!presenting && distance(walk.position, snowmanStop) > 18) || action.age > (motion.matches && presenting ? .65 : 2.7)) {
            building.current = undefined;
            if (action.kind === "missing") setMissingNose(false);
            // Let Freia leave mid-bow without interrupting her next destination.
            if (presenting && distance(walk.position, snowmanStop) < 10 && !walk.path.length) visit("olaf");
          }
        }
        const meal = bunny.advance(dt, walk.position, moving, railway.powered, food, camera.x, halfWidth);
        if (meal === "bite") sound("crunch");
        if (meal === "fed") {
          updateSave({ minner: { carrot: "bag", rabbitFed: true } });
          food = getSave().minner;
        }
        if (bunny.greeting) walk.facing = bunny.left ? "east" : "west";
        if (!motion.matches) {
          const idle = !action && food.carrot === "bag" && !moving && !bunny.greeting && bunny.phase !== "approach" && bunny.phase !== "listen";
          snow.advance(dt, walk.position, idle, camera.x, halfWidth);
          if (snow.drop?.hit) walk.facing = "south";
          canRest = idle && !snow.drop?.hit && !walk.keys.size && !walk.path.length;
        }
        if (mapVoice.current) {
          const message = bunny.phase === "friends" ? personalize("Freia og snøkaninen snuser på hverandre. To hjerter dukker opp.")
            : bunny.phase === "eat" ? "Snøkaninen spiser gulroten."
            : food.carrot === "snow" ? "Gulroten ligger i snøen ved huset."
            : food.carrot === "carried" ? personalize("Freia bærer en gulrot.")
            : snow.drop?.hit ? personalize("Snø fra en gran lander på hodet til Freia. Hun rister den av seg.") : "";
          if (mapVoice.current.textContent !== message) mapVoice.current.textContent = message;
        }
      }
      freia.advance(dt, canRest);
      updateCamera(dt, rider?.position.x ?? walk.position.x, time);
      if (catButton.current) {
        catButton.current.toggleAttribute("data-rolling", isRolling(walk.petting, time));
        const activity = freia.action?.kind;
        if (activity !== catButton.current.dataset.idle) {
          if (activity) catButton.current.dataset.idle = activity;
          else delete catButton.current.dataset.idle;
        }
        catButton.current.style.left = xPercent(walk.position.x);
        catButton.current.style.top = yPercent(walk.position.y - 42);
      }
      c.clearRect(-margin, 0, surface.width, world.height);
      if (railway.powered || railway.warmth === 1) {
        if (moonlight.current) moonlight.current.style.opacity = "0";
        drawLights(c, animation, breeze);
        if (decorated) drawGarland(c, animation);
      } else {
        if (railway.warmth > 0 && moonlight.current) moonlight.current.style.opacity = String(1 - railway.warmth);
        night.current?.lights(c, animation, railway.dawn, scene.current.phase === "opening" || scene.current.phase === "waking", breeze);
        if (railway.running) railLight(c, railway.angle, animation, railway.dawn);
      }
      if (free && canVisitOlaf(railway.powered, food.snowman)) {
        drawSnowman(c, food.snowman, animation, food.snowParts, building.current);
      }
      drawOrnaments(c, ornaments, railway.powered, railway.dawn, animation);
      c.save();
      if (!motion.matches) c.translate(railway.startOffset(), 0);
      drawTrain(c, railway.angle, animation, railway, breeze);
      c.restore();
      const goal = walk.path[walk.path.length - 1];
      if (goal) drawTarget(c, goal, animation);
      if (blocked.current && blocked.current.until > now) drawTarget(c, blocked.current, animation, true);
      paintGift(scene.current, time, animation);
      if (bunny && (!food.rabbitFed || food.carrot !== "bag")) {
        drawFeedingSpot(c, bunny, food.carrot, animation, time - dropped.current);
      }
      if (bunny) drawRabbit(c, bunny, animation);
      if (free) {
        drawFootprints(c, walk, time, animation > 0);
        drawCat(c, sprites, walk, time, animation, { carrying: food.carrot === "carried", rider, snowAge: snow.drop?.reaction, idle: freia.action, wind: breeze });
      }
      if (snow.drop) drawBranchSnow(c, snow.drop);
      if (bunny) drawGreeting(c, bunny, walk.position, animation);
      if (free) {
        if (!motion.matches && !mapPaused.current && !document.hidden) crowTime.current += dt;
        drawCrow(c, crowTime.current, motion.matches);
      }
      drawSnow(c, animation, margin, wind);
      if (!free && camera.zoom === 1) finishZoom(scene.current, time);
    };
    frameId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(frameId);
      resize.disconnect();
    };
  }, [sprites, walk, rabbit, railway, sound, finishZoom, decorated, ornaments, away, inside, visit]);

  // Let a solo train finish while the clearing's render loop is suspended.
  useEffect(() => {
    if (!inside) return;
    sound("stopWind");
    const entered = performance.now();
    return () => {
      if (railway.phase === "alone") {
        railway.advance((performance.now() - entered) / 1000, sound);
        setPhase(railway.phase);
      }
    };
  }, [inside, railway, sound]);

  if (snowField && sprites) {
    return <SnowField key={snowman} sprites={sprites} sound={sound} close={leaveSnow} />;
  }
  if (inside && sprites) {
    return <Workshop sprites={sprites} sound={sound} leave={closeVisit} />;
  }

  return (
    <main className="minner winter" aria-label="Vinterkartet på Minner" lang="nb" data-phase={phase} data-area={away ? "forest" : "clearing"} data-landing={onLanding ? "" : undefined}>
      {away && sprites && Forest && (
        <Forest walk={walk} paused={!!panel} sprites={sprites} sound={sound}
          cat={catButton} pet={pet} returnHome={returnHome} setArea={setArea} />
      )}
      {!away && <div className={Forest ? "winter__stage winter__returning" : "winter__stage"} ref={stage} style={{ opacity: ready ? 1 : 0, pointerEvents: ready ? "auto" : "none" }}>
        <img className="winter__landscape" src={landscapeUrl} alt="" draggable={false} />
        {powered && unlocked ? <Clockmaker miniature /> : (
          <img className="winter__stump" src={stumpUrl} alt="" draggable={false}
            style={{ left: xPercent(1088), top: yPercent(368), width: xPercent(264), height: yPercent(304) }} />
        )}
        {!powered && <canvas ref={moonlight} className="winter__landscape" width={world.width} height={world.height} aria-hidden />}
        <canvas ref={detail} aria-hidden width={giftLayer.width * giftLayer.scale} height={giftLayer.height * giftLayer.scale}
          style={{ left: xPercent(giftLayer.x), top: yPercent(giftLayer.y), pointerEvents: "none",
            width: xPercent(giftLayer.width), height: yPercent(giftLayer.height) }} />
        <canvas ref={canvas} className="winter__world" width={world.width} height={world.height}
          aria-label={awake ? personalize("Sibirkatten Freia på en snødekt sti rundt togbanen. Bruk piltastene eller trykk i snøen for å gå.")
            : "En rød gave står i snøen på stien foran perrongen."}
          style={{ pointerEvents: awake && !riding ? "auto" : "none" }}
          onClick={clickMap}
          onMouseMove={event => {
            event.currentTarget.style.cursor = onTrain(location(event), railway.angle) ? "pointer" : "";
          }} />
        {ready && !riding && <GiftControls gift={gift} tap={tap} read={read} offscreen={awake && bedHidden} />}
        {awake && !riding && powered && <>
          <button type="button" className="winter__spot winter__star" aria-label="Stjernen på juletreet" aria-haspopup="dialog"
            tabIndex={hidden.includes("train") ? -1 : 0} aria-hidden={hidden.includes("train")}
            style={{ left: xPercent(675), top: yPercent(458) }} onClick={() => visit("star")}>
            <span>Vårt neste eventyr</span>
          </button>
          {ornaments.length > 0 && (
            <TreeSpot ornaments={ornaments} offscreen={hidden.includes("train")}
              open={initial => visit({ ornaments, initial })} />
          )}
        </>}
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
          aria-label={personalize("Klapp Freia")} aria-keyshortcuts="K" onClick={pet} />}
        {awake && !riding && canVisitOlaf(powered, snowman) && (
          <button type="button" className="winter__spot winter__snowman" data-stage={snowman}
            aria-label={snowman === 3 && snowParts !== allParts ? "Pynt Olaf" : snowman === 3 && carrot === "carried" ? "Gi snømannen en gulrotnese" : snowActions[snowman]}
            style={{ left: xPercent(drift.x), top: yPercent(drift.y + 7), height: yPercent(snowHeights[snowman] + 12) }}
            onClick={buildSnowman} />
        )}
        {missingNose && snowman === 3 && !riding && (
          <span className="winter__missing winter__nose" role="status"
            style={{
              left: xPercent(noseBubble.x), top: yPercent(noseBubble.y),
              "--head-width": xPercent(2 * (drift.x - noseBubble.x))
            } as CSSProperties}>
            Mangler nese
          </span>
        )}
        {awake && !riding && carrot !== "bag" && (
          <button type="button" className="winter__spot winter__feed"
            aria-label={carrot === "carried" ? "Legg gulroten ved sporene i snøen" : "Gå tilbake til gulroten"}
            style={{ left: xPercent(feedingSpot.x), top: yPercent(feedingSpot.y) }} onClick={feed} />
        )}
      </div>}
      {!ready && !failed && <p role="status">På vei til lysningen …</p>}
      {forestError && <p role="alert">Skogsstien kunne ikke lastes. <button onClick={() => setForestError(false)}>Lukk</button></p>}
      {failed && <p role="alert">Kartet kunne ikke lastes. <button onClick={() => window.location.reload()}>Prøv igjen</button></p>}
      {reading && <GiftLetter close={close} />}
      {ready && !onLanding && !reading && (gift.phase === "wrapped" || gift.phase === "sleeping") && (
        <div key={gift.phase + gift.taps} className="winter__prompt winter__nudge" aria-hidden>
          <span>{gift.phase === "wrapped" ? gift.taps ? "Trykk igjen …" : "Trykk på gaven"
            : gift.taps ? "Én gang til …" : personalize("Trykk for å vekke Freia")}</span>
        </div>
      )}
      {ready && riding && (phase === "awakening"
        ? <span className="winter__voice" role="status">Strømmen er tilbake. Huset er åpent.</span>
        : <div className="winter__prompt">
            <button type="button" onClick={finishTrip}>Avslutt turen <kbd aria-hidden>Esc</kbd></button>
          </div>
      )}
      {awake && !riding && <>
        {!away && <span ref={mapVoice} className="winter__voice" role="status" />}
        {!away && panel !== "olaf" && bedHidden && <button type="button" className="winter__edge" aria-label="Gå tilbake til esken"
          style={{ top: "80%", [walk.position.x > bed.x ? "left" : "right"]: 8 }}
          onClick={() => { setHint(false); walk.go(start); }}>{walk.position.x > bed.x ? "‹ Esken" : "Esken ›"}</button>}
        {!away && panel !== "olaf" && hidden.map(id => {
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
            <button type="button" aria-keyshortcuts="E" onClick={() => visit(near)}>{near === "house" && !powered ? "Prøv døra" : places[near].action} <kbd aria-hidden>E</kbd></button>
          ) : hint && <span>Trykk i snøen for å gå med {names.pet}</span>}
        </div>
        {panel && <Visit panel={panel} running={railway.running} powered={powered}
          box={{ hasKey: powered && hasKey, unlocked: powered && unlocked,
            unlock: () => updateSave({ minner: { unlocked: true } }), rattle: () => sound("lock") }}
          close={closeVisit} depart={depart} />}
      </>}
    </main>
  );
}
