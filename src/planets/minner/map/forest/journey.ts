import { smooth } from "../../../../universe/travel/light";
import { printSpacing, type Walk } from "../walk";
import { world } from "../world";
import { lakeHeight, lakeView, seatY } from "./lake";
import { gate, lake } from "./trail";
import { drawWoodland, scenery, woodland } from "./woodland";

const walkingY = 555;

type Area = "trail" | "lake";

export class ForestJourney {
  scroll = 0;
  lift = 0;
  amount = 0;
  area: Area = "trail";
  private progress = 0;
  private lastStep = 0;
  private nextWind = 0;

  advance(walk: Walk, dt: number, time: number, reduced: boolean, sound: (effect: "wind" | "snow") => void) {
    const p = walk.position;
    this.scroll = Math.max(gate.y - 225, p.y - walkingY);
    const atLake = p.y === lake;
    this.progress = reduced ? Number(atLake) :
      Math.max(0, Math.min(1, this.progress + (atLake ? dt / 3.6 : -dt / 1.3)));
    this.amount = smooth(0, 1, this.progress);
    // Keep the camera and the paws anchored to the same point on the bench.
    this.lift = this.amount * (seatY - walkingY);
    this.area = atLake ? "lake" : "trail";
    if (atLake && !walk.moving && time - (walk.petting?.last ?? -Infinity) > 1.8) walk.facing = "north";
    const step = Math.floor(walk.steps / printSpacing);
    if (walk.moving && step !== this.lastStep && step % 2 === 0) sound("snow");
    this.lastStep = step;
    if (time > this.nextWind) {
      sound("wind");
      this.nextWind = time + 6 + Math.random() * 4;
    }
  }
}

export function forestPainter(winter: HTMLImageElement) {
  const art = scenery(winter);
  const ground = woodland(art);
  let sky: ReturnType<typeof lakeView> | undefined;
  let width = 0;

  return (c: CanvasRenderingContext2D, view: ForestJourney, x: number, visible: number, time: number) => {
    const { scroll, amount } = view;
    if (amount < 1) drawWoodland(c, ground, scroll, time);
    if (!amount) return;
    if (!sky || visible !== width) {
      width = visible;
      sky = lakeView(width, art);
    }
    const zoom = 1 + .12 * (1 - amount);
    const w = width * zoom + 4;
    const frame = sky(time);
    const scale = world.height * zoom / lakeHeight;
    c.save();
    c.imageSmoothingEnabled = false;
    c.globalAlpha = amount;
    c.drawImage(frame, x - w / 2, scroll + walkingY + view.lift - seatY * zoom, w, frame.height * scale);
    c.globalAlpha = .42 * Math.sin(Math.PI * amount);
    c.fillStyle = "#142343";
    c.fillRect(x - w / 2, scroll, w, world.height);
    c.restore();
  };
}
