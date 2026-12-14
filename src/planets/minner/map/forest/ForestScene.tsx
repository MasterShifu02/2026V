import { useEffect, useRef, useState, type MouseEvent } from "react";
import { drawCat, type CatSprites } from "../cat";
import { isRolling } from "../petting";
import type { useMapSounds } from "../useMapSounds";
import type { Walk } from "../walk";
import { drawSnow, drawTarget } from "../weather";
import { WinterWind } from "../wind";
import { world } from "../world";
import { forestPainter, ForestJourney } from "./journey";
import { LakeMoment } from "./LakeMoment";
import { gate, trailTarget, trailX } from "./trail";

type Props = {
  walk: Walk;
  paused: boolean;
  sprites: CatSprites & { winter: HTMLImageElement };
  pet: () => void;
  sound: ReturnType<typeof useMapSounds>;
  returnHome: () => void;
};

export default function ForestScene({ walk, paused, sprites, pet, sound, returnHome }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cat = useRef<HTMLButtonElement>(null);
  const [view] = useState(() => new ForestJourney());
  const [atLake, setAtLake] = useState(false);
  const [seated, setSeated] = useState(false);
  const glance = useRef(-Infinity);
  const focus = useRef(trailX(walk.position.y));

  function walkTo(event: MouseEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = world.height / rect.height;
    walk.go(trailTarget({
      x: focus.current + (event.clientX - rect.left - rect.width / 2) * scale,
      y: (event.clientY - rect.top) * scale
    }, view.scroll, view.area === "lake"));
  }

  useEffect(() => {
    const surface = canvas.current!;
    const button = cat.current!;
    const c = surface.getContext("2d", { alpha: false })!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = forestPainter(sprites.winter);
    const wind = new WinterWind();
    let still = false;
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      still = false;
      if (height) surface.width = Math.ceil(width * world.height / height);
    });
    resize.observe(surface);
    let previous = performance.now();
    let frameId: number;
    function frame(now: number) {
      frameId = requestAnimationFrame(frame);
      if (now - previous < (walk.keys.size || walk.path.length ? 14 : 30)) return;
      const dt = Math.min(.05, (now - previous) / 1000);
      previous = now;
      const time = now / 1000;
      const animation = motion.matches ? 0 : time;
      walk.advance(dt, time);
      if (walk.position.y <= gate.y) {
        cancelAnimationFrame(frameId);
        returnHome();
        return;
      }
      const before = view.area;
      const wasSeated = view.amount === 1;
      view.advance(walk, dt, time, motion.matches, sound);
      if (before !== view.area) setAtLake(view.area === "lake");
      if (wasSeated !== (view.amount === 1)) setSeated(view.amount === 1);
      if (walk.moving || walk.petting) glance.current = -Infinity;
      const sinceClose = time - glance.current;
      if (!motion.matches && sinceClose < 1.55) walk.facing = "south";
      // In reduced motion the sky, trees and snow are completely still.
      // Let prints and petting finish, then keep the last frame on screen.
      const resting = motion.matches && !walk.moving && !walk.path.length && !walk.prints.length
        && time - (walk.petting?.last ?? -Infinity) > 3.3;
      if (still && resting) return;
      still = resting;
      if (!motion.matches) wind.advance(dt);
      const { scroll, lift, amount } = view;
      const { width } = surface;
      // Keep the path centred on narrow screens, and let it wind freely on desktop.
      const follow = Math.max(0, Math.min(1, (world.width - width) / 850));
      const x = gate.x + (trailX(walk.position.y) - gate.x) * follow;
      focus.current = x;
      const left = x - width / 2;
      // Leave the right end of the seat free for the folded receipt.
      const shift = amount * (-30 - .55 * (walk.position.x - gate.x));
      button.style.left = (walk.position.x + shift - left) / width * 100 + "%";
      button.style.top = (walk.position.y - scroll + lift - 42) / world.height * 100 + "%";
      button.toggleAttribute("data-rolling", isRolling(walk.petting, time));
      if (width > world.width * 2 - 40) {
        c.fillStyle = "#050b20";
        c.fillRect(0, 0, width, world.height);
      }
      c.save();
      c.translate(-left, -scroll);
      paint(c, view, x, width, animation);
      const target = walk.path[walk.path.length - 1];
      if (target && target.y > gate.y && !amount) drawTarget(c, target, animation);
      const breeze = wind.strength - amount * (.36 + .1 * Math.sin(animation * 1.7));
      c.translate(shift, 0);
      drawCat(c, sprites, walk, time, animation, {
        wind: Math.max(-1, breeze), lift, shore: amount,
        blink: !motion.matches && sinceClose < 1.55 ? sinceClose > .55 && sinceClose < .83 : undefined
      });
      c.restore();
      c.save();
      c.translate(-left, 0);
      drawSnow(c, animation, Math.max(0, (width - world.width) / 2) + 160, wind, amount);
      c.restore();
    }
    frameId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(frameId);
      resize.disconnect();
    };
  }, [view, walk, sprites, returnHome, sound]);

  return (
    <div className="winter__forest" data-view={atLake ? "lake" : "trail"}>
      <canvas ref={canvas} height={world.height} width={world.width} onClick={walkTo}
        aria-label={atLake ? "Freia sitter på en trebenk ved vannet. Nordlyset speiler seg i isen." : "En smal sti gjennom snøen."} />
      <button type="button" ref={cat} className="winter__cat" onClick={pet}
        aria-label="Klapp Freia" aria-keyshortcuts="K" />
      {seated && <LakeMoment paused={paused}
        open={() => { walk.stop(); sound("paper"); }}
        close={() => { glance.current = performance.now() / 1000; }} />}
      <span className="winter__voice" role="status">
        {atLake ? "Freia sitter på benken og ser nordlyset over isen. Trykk i landskapet eller gå opp for å dra tilbake."
          : "Skogsstien. Gå ned mot vannet eller opp mot lysningen. Du kan også trykke nederst eller øverst på stien."}
      </span>
    </div>
  );
}
