import type { CatSprites } from "../cat";
import { rest } from "../drawIdle";
import { sit } from "../rest";
import { scarfFrame } from "../scarf";
import { bed, glitterBox } from "./floor";

const blanket = { x: 296, y: 242 };
const glitter = { x: glitterBox.rect[0] + glitterBox.rect[2] / 2, y: glitterBox.rect[1] + 61 };
const flight = .49;

// Walk stays on the accessible floor tile. Only the sprite and its touch
// target leave the floor, so the next route starts exactly where she lands.
export class WorkshopJump {
  destination?: "bed" | "glitter";
  private phase: "floor" | "up" | "rest" | "down" = "floor";
  private age = 0;
  private waking = false;

  get active() { return this.phase !== "floor"; }
  get inBox() { return this.destination === "glitter" && this.phase === "rest"; }
  get sleeping() { return this.phase === "rest" && this.age >= 1.25; }
  get jumping() { return this.phase === "up" || this.phase === "down"; }

  start(destination: "bed" | "glitter") {
    this.destination = destination;
    this.phase = "up";
    this.age = 0;
    this.waking = false;
  }

  returnToFloor() {
    if (!this.active || this.waking) return;
    this.waking = true;
    return this.destination;
  }

  advance(dt: number, reduced: boolean) {
    this.age += dt;
    if (this.phase === "up" && (reduced || this.age >= .16 + flight)) {
      this.phase = "rest";
      this.age = reduced ? 1.25 : 0;
    }
    if (this.phase === "rest" && this.waking) {
      this.phase = "down";
      this.age = 0;
    }
    if (this.phase === "down" && (reduced || this.age >= .24 + flight)) {
      this.phase = "floor";
      this.destination = undefined;
    }
  }

  draw(c: CanvasRenderingContext2D, sprites: CatSprites, reduced: boolean) {
    const box = this.destination === "glitter";
    const stop = box ? glitterBox.stop : bed.stop;
    const end = box ? glitter : blanket;
    const up = this.phase === "up";
    const t = Math.max(0, Math.min(1, (this.age - (up ? .16 : .24)) / flight));
    const progress = this.phase === "rest" ? 1 : up ? t : 1 - t;
    const arc = 4 * progress * (1 - progress);
    const x = Math.round(stop.x + (end.x - stop.x) * progress);
    const y = Math.round(stop.y + (end.y - stop.y) * progress - 84 * arc);

    c.save();
    // Fade the shadow out at takeoff and back in on landing.
    const atDestination = progress > .5;
    c.fillStyle = "#180c37a3";
    c.globalAlpha = 1 - arc;
    c.beginPath();
    c.ellipse(x, atDestination ? end.y - 3 : stop.y, atDestination ? 39 : 32, 7, 0, 0, 2 * Math.PI);
    c.fill();
    c.restore();

    c.save();
    c.translate(x, y);
    if (this.phase === "rest") {
      if (box) {
        const bob = reduced ? 0 : Math.round(2 * Math.sin(this.age * 3));
        sit(c, sprites.sit, reduced || this.age % 3.6 < .9 ? "happy" : "south", bob);
      } else if (this.age < .2) sit(c, sprites.sit, "happy");
      else if (this.age < .84) rest(c, sprites.sleep, "yawn");
      else if (!this.sleeping) rest(c, sprites.sleep, "chin");
      else rest(c, sprites.sleep, "curled", reduced ? 0 : 1.6 * Math.sin((this.age - 1.25) * 2.4));
    } else if (!t && !up && !box) {
      rest(c, sprites.sleep, "stretch");
    } else {
      const cell = sprites.walk.naturalWidth / 4;
      const step = t < .15 ? 1 : t < .48 ? 2 : t < .8 ? 3 : 0;
      if (up !== box) c.scale(-1, 1);
      c.rotate(.28 * (2 * t - 1));
      scarfFrame(c, sprites.walk, step, 1, cell, 99, -51, -84);
    }
    c.restore();
    return { x, y: y - 36, cover: box && progress > .65 };
  }
}
