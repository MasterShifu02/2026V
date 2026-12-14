import { printSpacing, type Walk } from "../walk";
import { world } from "../world";
import { arrivalDuration, benchScene, departureDuration, touchdown, type Phase } from "./benchScene";
import { ForestPass, type ForestSound } from "./forestPass";
import { gustStart, IceStory } from "./iceStory";
import { lakeHeight, lakeView, seatY } from "./lake";
import { gate, lake } from "./trail";
import { drawGlimpse, drawWoodland, scenery, woodland } from "./woodland";

export class ForestJourney {
  scroll = 0;
  phase: Phase = "trail";
  elapsed = 0;
  turned = false;
  ice = new IceStory();
  readonly pass: ForestPass;
  private lastStep = 0;
  private nextWind = 0;

  constructor(shadowSeen = false) {
    this.pass = new ForestPass(shadowSeen);
  }

  get transitioning() {
    return this.phase === "arriving" || this.phase === "leaving";
  }

  private change(phase: Phase) {
    if (phase === "arriving") this.ice = new IceStory();
    this.phase = phase;
    this.elapsed = 0;
  }

  advance(walk: Walk, dt: number, time: number, reduced: boolean, sound: (effect: "wind" | "gust" | "snow" | ForestSound) => void) {
    // Keep the route back to the gift queued during the jump down.
    if (this.phase === "seated") {
      this.turned = walk.facing === "south";
      const before = this.ice.visitor ?? -1;
      this.ice.advance(dt, reduced);
      const now = this.ice.visitor ?? -1;
      if (before < gustStart && now >= gustStart) {
        sound("gust");
        this.nextWind = time + 6;
      }
      if ((before < .4 && now >= .4) || (before < 4 && now >= 4)) sound("skid");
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
      this.pass.beginReturn();
      this.change("trail");
    }
    if (this.phase === "seated" && !walk.moving && time - (walk.petting?.last ?? -Infinity) > 1.8) {
      walk.facing = "north";
    }

    const step = Math.floor(walk.steps / printSpacing);
    if (this.phase === "trail" && walk.moving && step !== this.lastStep && step % 2 === 0) sound("snow");
    this.lastStep = step;
    const y = walk.position.y;
    if (this.phase === "trail") this.pass.advance(y, dt, sound);
    // Leave a stretch of quiet between the last sound and the open snow.
    const visiting = this.phase === "seated" && this.ice.visitor !== undefined;
    if (!visiting && time > this.nextWind && (y < gate.y + 350 || y > lake - 180)) {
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

  const paint = (c: CanvasRenderingContext2D, view: ForestJourney, x: number, visible: number, time: number) => {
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
    const frame = sky(time, shot.light, view.ice, time && view.phase === "seated" ? view.ice.visitor : undefined);
    const scale = world.height * shot.zoom / lakeHeight;
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(frame, x - w / 2, view.scroll + shot.benchY - seatY * shot.zoom, w, frame.height * scale);
    c.restore();
    return shot;
  };

  return { paint, paintShadow: (c: CanvasRenderingContext2D, pass: ForestPass) => {
    const shadow = pass.shadow;
    if (shadow) drawGlimpse(c, ground, shadow, pass.returning);
  } };
}
