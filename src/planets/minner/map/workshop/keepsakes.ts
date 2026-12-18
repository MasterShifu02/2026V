import { smooth, star, tau } from "../../../../universe/travel/light";
import { keepsake } from "../snowman";
import { glow } from "../weather";
import { distance, type Point } from "../world";
import type { Reaction } from "./atmosphere";
import { drawer } from "./floor";

export function drawKeepsakes(c: CanvasRenderingContext2D, art: HTMLImageElement, time: number,
  reaction: Reaction | undefined, cat: Point, unlocked: boolean, open: boolean, awake: boolean,
  melkerull?: HTMLImageElement) {
  const age = time && reaction ? time - reaction.start : Infinity;
  const drawerAge = reaction?.item.id === "drawer" ? age : Infinity;
  const globeAge = reaction?.item.id === "globe" ? age : Infinity;
  const pull = smooth(.18, .68, drawerAge);
  const extension = Math.round(36 * (open ? pull : 1 - pull));
  c.save();
  if (extension) {
    // Slide the original front down to reveal a velvet-lined drawer.
    c.fillStyle = "#2c0c14";
    c.fillRect(962, 544, 121, extension + 35);
    c.fillStyle = "#91421a";
    c.fillRect(965, 547, 115, extension);
    c.fillStyle = "#201630";
    c.fillRect(970, 547, 105, extension);
    c.fillStyle = "#422442";
    c.fillRect(973, 550, 99, Math.max(0, extension - 5));
    if (melkerull) {
      // The wrapper occupies the centre strip of the square photo.
      c.save();
      c.beginPath();
      c.rect(970, 547, 105, extension);
      c.clip();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(melkerull, 0, 364, 860, 132, 974, 520 + extension, 97, 15);
      c.restore();
    }
    c.drawImage(art, 962, 544, 121, 35, 962, 544 + extension, 121, 35);
  }
  const close = distance(cat, drawer.stop) < 145;
  if (!unlocked || drawerAge < .6) {
    keepsake(c, "key", 1060, 560 + extension, close ? 1.8 : 1.23);
  }
  if (awake) {
    const swirl = Math.sin(Math.min(1, globeAge / 1.6) * Math.PI);
    c.globalCompositeOperation = "screen";
    c.globalAlpha = .46 + .07 * Math.cos(time * 3);
    glow(c, 1097, 319, 85, "#58cfff");
    glow(c, 1092, 326, 26, "#ffaa28");
    for (let i = 0; i < 7; i++) {
      const angle = time * .44 + i * tau / 7;
      const radius = 48 + swirl * 21;
      c.globalAlpha = .7 + .27 * Math.cos(i + time * 3);
      star(c, 1097 + radius * Math.cos(angle), 314 + radius * Math.sin(angle),
        3 + swirl * 6, "#ddffff");
    }
  }
  if ((!awake && distance(cat, { x: 1097, y: 374 }) < 210) || globeAge < 1.05) {
    const lift = smooth(0, 1.05, globeAge);
    keepsake(c, "flake", 1097, 389 - (awake ? 76 * lift : 0), 2.2);
  }
  c.restore();
}
