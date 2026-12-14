import { printSpacing, type Walk } from "../walk";
import { world } from "../world";
import { arrivalDuration, benchScene, departureDuration, touchdown, type Phase } from "./benchScene";
import { IceStory } from "./iceStory";
import { lakeHeight, lakeView, seatY } from "./lake";
import { gate, lake } from "./trail";
import { drawWoodland, scenery, woodland } from "./woodland";

export class ForestJourney {
  scroll = 0;
  phase: Phase = "trail";
  elapsed = 0;
  turned = false;
  ice = new IceStory();
  private lastStep = 0;
  private nextWind = 0;

  get transitioning() {
    return this.phase === "arriving" || this.phase === "leaving";
  }

  private change(phase: Phase) {
    if (phase === "arriving") this.ice = new IceStory();
    this.phase = phase;
    this.elapsed = 0;
  }

  advance(walk: Walk, dt: number, time: number, reduced: boolean, sound: (effect: "wind" | "snow") => void) {
    // Keep the route back to the gift queued during the jump down.
    if (this.phase === "seated") {
      this.turned = walk.facing === "south";
      this.ice.advance(dt);
    }
    if (!this.transitioning) walk.advance(dt, time);
    if (this.phase === "leaving" && !reduced && this.elapsed < touchdown && this.elapsed + dt >= touchdown) {
      sound("snow");
    }
    this.scroll = Math.max(gate.y - 225, walk.position.y - 555);
    this.elapsed += dt;
    if (walk.position.y === lake && this.phase === "trail") {
      this.change("arriving");
      walk.facing = "south";
      walk.moving = false;
    } else if (walk.position.y < lake && this.phase === "seated") {
      this.change("leaving");
    }
    if (this.phase === "arriving" && (reduced || this.elapsed >= arrivalDuration)) {
      this.change("seated");
      walk.prints = [];
    } else if (this.phase === "leaving" && (reduced || this.elapsed >= departureDuration)) {
      this.change("trail");
    }
    if (this.phase === "seated" && !walk.moving && time - (walk.petting?.last ?? -Infinity) > 1.8) {
      walk.facing = "north";
    }

    const step = Math.floor(walk.steps / printSpacing);
    if (this.phase === "trail" && walk.moving && step !== this.lastStep && step % 2 === 0) sound("snow");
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
    const shot = benchScene(view.phase, view.elapsed);
    if (!shot.lakeside) {
      drawWoodland(c, ground, view.scroll, time);
      return shot;
    }
    if (!sky || visible !== width) {
      width = visible;
      sky = lakeView(width, art);
    }
    const w = width * shot.zoom + 4;
    const frame = sky(time, shot.light, view.ice);
    const scale = world.height * shot.zoom / lakeHeight;
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(frame, x - w / 2, view.scroll + shot.benchY - seatY * shot.zoom, w, frame.height * scale);
    c.restore();
    return shot;
  };
}
