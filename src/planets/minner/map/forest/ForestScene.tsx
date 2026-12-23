import { personalize } from "../../../../app/profile";
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { getSave, updateSave } from "../../../../shared/storage/gameSave";
import { drawCat, drawFootprints, type CatSprites } from "../cat";
import { isRolling } from "../petting";
import type { useMapSounds } from "../useMapSounds";
import type { Walk } from "../walk";
import { drawSnow, drawTarget } from "../weather";
import { WinterWind } from "../wind";
import { mix } from "../../../../universe/travel/light";
import { lakeGust } from "./iceStory";
import { world } from "../world";
import { forestPainter, ForestJourney } from "./journey";
import { drawBag, bag } from "./carrotBag";
import { drawCarrot } from "../carrot";
import { drawBenchCat } from "./benchCat";
import { LakeMoment } from "./LakeMoment";
import { lakeHeight, radioRock, seatY } from "./lake";
import { gate, lake, trailTarget, trailX } from "./trail";

type Props = {
  walk: Walk;
  paused: boolean;
  sprites: CatSprites & { winter: HTMLImageElement };
  cat: RefObject<HTMLButtonElement>;
  pet: () => void;
  sound: ReturnType<typeof useMapSounds>;
  returnHome: () => void;
  setArea: (area: "trail" | "lake") => void;
};

export default function ForestScene({ walk, paused, sprites, cat, pet, sound, returnHome, setArea }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [view] = useState(() => new ForestJourney(getSave().minner.shadowSeen));
  const [phase, setPhase] = useState(view.phase);
  const seated = phase === "seated";
  const transitioning = phase === "arriving" || phase === "leaving";
  const inscription = useRef<HTMLSpanElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const pause = useRef(paused);
  pause.current = paused;
  const picked = useRef(-Infinity);
  const glance = useRef(-Infinity);
  const focus = useRef(trailX(walk.position.y));

  function walkTo(event: MouseEvent<HTMLCanvasElement>) {
    if (view.transitioning) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = world.height / rect.height;
    walk.go(trailTarget({
      x: focus.current + (event.clientX - rect.left - rect.width / 2) * scale,
      y: (event.clientY - rect.top) * scale
    }, view.scroll, seated));
  }

  useEffect(() => {
    const surface = canvas.current!;
    const button = cat.current!;
    const c = surface.getContext("2d", { alpha: false })!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { paint, paintShadow } = forestPainter(sprites.winter);
    const wind = new WinterWind();
    let still = false;
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      still = false;
      if (!height) return;
      surface.width = Math.ceil(width * world.height / height);
      const rock = radioRock(Math.ceil(surface.width * lakeHeight / world.height));
      overlay.current?.style.setProperty("--rock-x", (rock.x - 8) / lakeHeight * 100 + "dvh");
      overlay.current?.style.setProperty("--rock-y", ((rock.y + 5) / lakeHeight - seatY / world.height) * 100 + "dvh");
    });
    resize.observe(surface);
    let previous = performance.now();
    let frameId: number;
    function frame(now: number) {
      frameId = requestAnimationFrame(frame);
      if (now - previous < (view.transitioning || walk.keys.size || walk.path.length ? 14 : 30)) return;
      const dt = Math.min(.05, (now - previous) / 1000);
      previous = now;
      const time = now / 1000;
      const animation = motion.matches ? 0 : time;
      if (pause.current || document.hidden) return;
      const before = view.phase;
      view.advance(walk, dt, time, motion.matches, sound);
      if (before !== view.phase) {
        setPhase(view.phase);
        setArea(view.phase === "trail" ? "trail" : "lake");
      }
      if (walk.position.y <= gate.y) {
        cancelAnimationFrame(frameId);
        returnHome();
        return;
      }
      if (walk.moving || walk.petting) glance.current = -Infinity;
      const sinceClose = time - glance.current;
      if (!motion.matches && sinceClose < 1.55) walk.facing = "south";
      // In reduced motion the sky, trees and snow are completely still.
      // Redraw a resting scene only when the inscription changes.
      const resting = motion.matches && !walk.moving && !walk.path.length && !walk.prints.length
        && time - (walk.petting?.last ?? -Infinity) > 3.3;
      const message = view.phase === "seated" ? view.ice.message : "";
      if (inscription.current && inscription.current.textContent !== message) {
        inscription.current.textContent = message;
        still = false;
      }
      const carrying = getSave().minner.carrot === "carried";
      const sincePick = time - picked.current;
      const pickup = carrying && view.phase === "seated" && sincePick < 1.8;
      if (pickup) walk.facing = "south";
      if (still && resting && sincePick > 2) return;
      still = resting;
      const visitor = animation && view.phase === "seated" ? view.ice.visitor : undefined;
      const gust = visitor !== undefined && !view.ice.reading ? lakeGust(visitor) : 0;
      if (!motion.matches) wind.advance(dt, gust);
      const { scroll } = view;
      const { width } = surface;
      // Keep the path centred on narrow screens, and let it wind freely on desktop.
      const follow = Math.max(0, Math.min(1, (world.width - width) / 850));
      const x = gate.x + (trailX(walk.position.y) - gate.x) * follow;
      focus.current = x;
      const left = x - width / 2;
      // Keep Freia near the middle of the bench, clear of the receipt.
      const seatX = .08 * (walk.position.x - gate.x);
      button.toggleAttribute("data-rolling", isRolling(walk.petting, time));
      if (width > world.width * 2 - 40) {
        c.fillStyle = "#050b20";
        c.fillRect(0, 0, width, world.height);
      }
      c.save();
      c.translate(-left, -scroll);
      const shot = paint(c, view, x, width, animation);
      // Save only once the fawn has reached the middle of the ice.
      if (visitor !== undefined && visitor >= 3.5 && visitor < 4 && !getSave().minner.fawnSeen) {
        updateSave({ minner: { fawnSeen: true } });
      }
      if (!shot.lakeside) {
        drawFootprints(c, walk, time, animation > 0);
        if (animation) paintShadow(c, view.pass);
      }
      // Only count a visible pass through the open snow, never a turn
      // before the bend or a walk with the animation disabled.
      if (animation && !shot.lakeside && view.pass.inOpenSnow && !getSave().minner.shadowSeen) {
        updateSave({ minner: { shadowSeen: true } });
      }
      const { lakeside, veil, benchY, zoom, snow } = shot;
      const target = walk.path[walk.path.length - 1];
      if (target && target.y > gate.y && target.y < lake && !lakeside) drawTarget(c, target, animation);
      const ambient = Math.max(-1, wind.strength - .36 - .1 * Math.sin(animation * 1.7));
      const windAtBench = mix(ambient, .93, gust);
      const benchScale = world.height * zoom / lakeHeight;
      if (lakeside) {
        c.save();
        c.translate(x, scroll + benchY);
        c.scale(benchScale, benchScale);
        drawBag(c, animation, carrying);
        c.restore();
      }
      if (lakeside && view.transitioning) {
        c.translate(x, scroll + benchY);
        c.scale(zoom, zoom);
        drawBenchCat(c, sprites, shot, view.elapsed, view.phase === "leaving", view.turned, seatX,
          { time: animation, strength: windAtBench, fur: sprites.sit }, carrying);
      } else {
        const px = lakeside ? x + seatX : walk.position.x;
        const py = lakeside ? scroll + benchY : walk.position.y;
        button.style.left = (px - left) / width * 100 + "%";
        button.style.top = (py - scroll - 42) / world.height * 100 + "%";
        c.translate(px - walk.position.x, py - walk.position.y);
        const lifting = pickup && !motion.matches && sincePick < .42;
        drawCat(c, sprites, walk, time, animation, {
          carrying: carrying && !lifting,
          watching: walk.facing === "north" && sinceClose >= 1.55 ? visitor : undefined,
          listen: !motion.matches && view.phase === "trail" ? view.pass.listen : undefined,
          wind: lakeside ? windAtBench : wind.strength,
          shore: lakeside ? 1 : 0, standing: view.transitioning,
          blink: !motion.matches && sinceClose < 1.55 ? sinceClose > .55 && sinceClose < .83 : undefined
        });
        if (lifting) {
          const p = sincePick / .42;
          drawCarrot(c, walk.position.x + mix(bag.x * benchScale - seatX, 4, p),
            walk.position.y + mix((bag.y - 7) * benchScale, -41, p) - 44 * Math.sin(p * Math.PI),
            1.55, (1 - p) * -1.2);
        }
      }
      c.restore();
      if (veil) {
        c.fillStyle = `rgba(5, 12, 34, ${veil})`;
        c.fillRect(0, 0, width, world.height);
      }
      if (overlay.current && (view.transitioning || before !== view.phase)) {
        overlay.current.style.opacity = String(lakeside ? 1 - veil : 0);
        overlay.current.style.setProperty("--bench-y", benchY / world.height * 100 + "%");
        overlay.current.style.setProperty("--bench-zoom", String(zoom));
      }
      c.save();
      c.translate(-left, 0);
      drawSnow(c, animation, Math.max(0, (width - world.width) / 2) + 160, wind, snow);
      c.restore();
    }
    frameId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(frameId);
      resize.disconnect();
    };
  }, [view, walk, sprites, cat, returnHome, sound, setArea]);

  return (
    <div className="winter__forest" data-view={seated ? "lake" : phase}>
      <canvas ref={canvas} height={world.height} width={world.width} onClick={walkTo}
        aria-label={transitioning ? personalize("Freia er på vei mellom benken og skogsstien.") : seated ? personalize("Freia sitter på en trebenk ved vannet. Nordlyset speiler seg i isen.") : "En smal sti gjennom snøen."} />
      <button type="button" ref={cat} hidden={transitioning} disabled={transitioning} className="winter__cat" onClick={pet}
        aria-label={personalize("Klapp Freia")} aria-keyshortcuts="K" />
      <div ref={overlay} className="winter__bench">
        {phase !== "trail" && <LakeMoment seated={seated} paused={paused}
          take={() => {
            if (getSave().minner.carrot !== "bag") return;
            walk.stop();
            picked.current = performance.now() / 1000;
            updateSave({ minner: { carrot: "carried" } });
            sound("paper");
          }}
          open={() => {
            walk.stop();
            if (view.ice.visitor !== undefined) sound("stopWind");
            view.ice.reading = true;
            sound("paper");
          }}
          close={() => {
            const surface = canvas.current!;
            view.ice.closeReceipt(getSave().minner.fawnSeen, surface.width / surface.height);
            glance.current = performance.now() / 1000;
          }} />}
      </div>
      <span ref={inscription} className="winter__voice" role="status" lang="en" />
      <span className="winter__voice" role="status">
        {transitioning ? "" : seated ? personalize("Freia sitter på benken og ser nordlyset over isen. Trykk i landskapet eller gå opp for å dra tilbake.")
          : "Skogsstien. Gå ned mot vannet eller opp mot lysningen. Du kan også trykke nederst eller øverst på stien."}
      </span>
    </div>
  );
}
