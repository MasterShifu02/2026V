import { random, smooth } from "../../../../universe/travel/light";
import { question, revealDuration, type IceStory } from "./iceStory";
import { lakeDrift } from "./lakeDrift";
import { sheet } from "./woodland";

type Pen = CanvasRenderingContext2D;

// Each cut is a short run of x,y pairs on a ten-pixel baseline.
const cuts: Record<string, [number, ...number[][]]> = {
  " ": [5],
  "?": [9, [0,2, 2,0, 5,0, 6,1, 6,3, 3,6, 3,7], [3,10, 3,10]],
  w: [11, [0,4, 1,10, 2,10, 4,5, 5,10, 6,10, 8,6, 8,4]],
  a: [8, [5,5, 4,4, 2,4, 0,6, 0,9, 1,10, 3,10, 5,8], [5,4, 5,9, 6,10]],
  n: [8, [0,4, 0,10], [0,7, 3,4, 4,4, 5,5, 5,10]],
  g: [8, [5,5, 4,4, 2,4, 0,6, 0,9, 1,10, 3,10, 5,8], [5,4, 5,12, 3,14, 0,14, -1,13]],
  o: [8, [4,4, 2,4, 0,6, 0,9, 1,10, 3,10, 5,8, 5,5, 4,4]],
  f: [6, [5,1, 4,0, 3,0, 1,2, 1,12], [-1,5, 4,5]],
  r: [6, [0,4, 0,10], [0,7, 3,4, 4,4]],
  h: [8, [0,0, 0,10], [0,7, 3,4, 4,4, 5,5, 5,9, 6,10]],
  i: [4, [0,4, 0,9, 1,10], [0,1, 0,1]],
  k: [8, [0,0, 0,10], [0,8, 5,4], [2,7, 5,10]],
  e: [8, [0,7, 5,7, 5,5, 4,4, 2,4, 0,6, 0,9, 1,10, 4,10, 5,9]],
};

// Project the cuts onto the lake before rasterizing, keeping individual
// scratches a pixel wide even on a narrow screen.
export function iceCarving(lakeWidth: number) {
  const next = random(1896);
  const letters = Array.from(question, char => cuts[char]);
  const width = letters.reduce((sum, [advance]) => sum + advance, 0);
  const fit = Math.min(1, lakeWidth * .75 / width);
  const groove = sheet(width * fit + 12, 22);
  const frost = sheet(groove.canvas.width, groove.canvas.height);
  const { width: w, height: h } = frost.canvas;
  const x = Math.round((lakeWidth - w) / 2), y = 250;
  let left = 6;
  for (const [advance, ...strokes] of letters) {
    const top = 5 + (next() - .5) * 1.1 - 1.4 * left / w;
    const tilt = .12 + .09 * next();
    for (const stroke of strokes) {
      for (let i = 2; i < stroke.length; i += 2) {
        const dx = stroke[i] - stroke[i - 2], dy = stroke[i + 1] - stroke[i - 1];
        const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
        for (let j = 0; j <= steps; j++) {
          const v = stroke[i - 1] + dy * j / steps;
          const u = left + (stroke[i - 2] + dx * j / steps + tilt * (10 - v)) * fit;
          // Converge toward the far shore. The nearer edge opens slightly.
          const exact = u + (u - w / 2) * (v - 7) * .004;
          const px = Math.round(exact);
          const py = Math.round(top + v * .9);
          groove.fillStyle = "#030f2b";
          groove.fillRect(px, py - 1, 1, 1);
          frost.fillStyle = "#a5cde0";
          frost.globalAlpha = .35;
          frost.fillRect(px + Math.sign(exact - px), py, 1, 1);
          frost.globalAlpha = .76 + next() * .24;
          frost.fillRect(px, py, 1, 1);
          // Fine horizontal chips follow the grain of the surrounding ice.
          if (next() < .13) {
            frost.globalAlpha = .26;
            frost.fillRect(px - 1, py + 1, 2 + Math.floor(next() * 3), 1);
          }
        }
      }
    }
    left += advance * fit;
  }

  const facet = sheet(w, h);
  const exposed = sheet(w, h);
  const drift = lakeDrift(w, h);
  return (c: Pen, story: IceStory, still: boolean) => {
    const t = story.age;
    if (t < 0 || t >= revealDuration) return;
    const light = still ? 1 : smooth(revealDuration, 7.3, t);

    // The angled edge catches a slightly different part of the real
    // reflection. Mask it to the frost without reading pixels back to JS.
    facet.globalCompositeOperation = "copy";
    facet.drawImage(c.canvas, x + 1, y - 4, w, h, 0, 0, w, h);
    facet.globalCompositeOperation = "screen";
    facet.drawImage(frost.canvas, 0, 0);
    facet.globalCompositeOperation = "destination-in";
    facet.drawImage(frost.canvas, 0, 0);
    exposed.globalCompositeOperation = "copy";
    exposed.globalAlpha = .62;
    exposed.drawImage(groove.canvas, 0, 0);
    exposed.globalCompositeOperation = "source-over";
    exposed.globalAlpha = .87;
    exposed.drawImage(facet.canvas, 0, 0);
    if (!still) drift(c, exposed, x, y, t);

    c.save();
    c.globalAlpha = light;
    c.drawImage(exposed.canvas, x, y);
    c.restore();
  };
}
