import { mix, smooth } from "../../../../universe/travel/light";
import { clearLine, distance, world, type Point } from "../world";
import type { GameSave } from "../../../../shared/storage/schema";
import { spots } from "./spots";

export const rabbitScale = 0.65;

// The den between the berries and rocks left of the house.
const berryDen = spots[1];
export const feedingSpot = { x: berryDen.rest.x + 33, y: berryDen.rest.y - 11 };
export const dropAt = { x: feedingSpot.x + 34, y: feedingSpot.y + 7 };
export const watchFrom = { x: feedingSpot.x + 98, y: dropAt.y };
export const biteInterval = .56;
export const bites = 5;

const shy = 68;
const curious = 132;

type Phase = "hungry" | "eat" | "hidden" | "peek" | "explore" | "wash" | "rest" | "listen" | "approach" | "sniff" | "friends" | "retreat";
type Hop = { from: Point; to: Point; duration: number; elapsed: number };
type Print = Point & { angle: number; age: number };

export class SnowRabbit {
  phase: Phase = "hidden";
  age = 0;
  spot = spots[0];
  position = this.spot.den;
  left = true;
  prints: Print[] = [];
  private hop?: Hop;
  private trail: Point[] = [];
  private wait = 0;
  private still = 0;
  private lastSpot?: typeof this.spot;
  private wayBack: Point[] = [];
  private startled = false;

  private untilVisit: number;
  private mealWait = 0;

  get eaten() {
    return this.phase === "eat" ? Math.min(bites, Math.floor(this.age / biteInterval)) : 0;
  }

  constructor(private readonly random = Math.random) {
    this.untilVisit = this.delay();
  }

  private delay() {
    return 30 + this.random() * 30;
  }

  private emerge(cat: Point, cameraX: number, halfWidth: number) {
    const safe = spots.filter(s => s !== this.lastSpot && distance(cat, s.edge) > 105 &&
      distance(cat, s.rest) >= shy && s.via.every(p => distance(cat, p) >= shy));
    const visible = safe.filter(s => Math.abs(cameraX - s.rest.x) < halfWidth - 24);
    const choices = visible.length ? visible : safe;
    if (!choices.length) return;
    this.spot = choices[Math.floor(this.random() * choices.length)];
    this.lastSpot = this.spot;
    this.position = this.spot.den;
    // Measure from one appearance to the next, even when Freia scares it off.
    this.untilVisit = this.delay();
    this.enter("peek");
    this.jump(this.spot.edge, .42);
  }

  hide() {
    this.mealWait = 0;
    this.enter("hidden");
    this.position = this.spot.den;
    this.wayBack = [];
    this.hop = undefined;
    this.trail = [];
    this.prints = [];
    this.startled = false;
  }

  get flight() {
    if (!this.hop) return 0;
    const t = this.hop.elapsed / this.hop.duration;
    const reach = Math.min(1, distance(this.hop.from, this.hop.to) / 38);
    return reach * Math.max(0, 4 * t * (1 - t));
  }

  get greeting() {
    return this.phase === "sniff" || this.phase === "friends";
  }

  private enter(phase: Phase, wait = 0) {
    this.phase = phase;
    this.age = 0;
    this.wait = wait;
    this.still = 0;
  }

  private jump(to: Point, duration: number) {
    const from = this.position;
    if (this.phase !== "retreat") this.wayBack.push(from);
    if (Math.abs(to.x - from.x) > Math.abs(to.y - from.y) / 3) this.left = to.x < from.x;
    this.hop = { from, to, duration, elapsed: 0 };
  }

  private advanceHop(hop: Hop, dt: number) {
    const { from, to, duration } = hop;
    hop.elapsed += dt;
    const t = smooth(0, duration, hop.elapsed);
    this.position = { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) };
    if (hop.elapsed < duration) return;
    this.hop = undefined;
    this.position = to;
    this.wait = this.phase === "retreat" ? .04 : .14;
    if (to !== this.spot.edge && to !== this.spot.den) {
      this.prints.push({ ...to, age: 0, angle: Math.atan2(to.y - from.y, to.x - from.x) });
    }
  }

  // Take short bounds along each leg. Never slide between two poses.
  private follow(duration: number) {
    const goal = this.trail[0];
    const length = distance(this.position, goal);
    const steps = Math.max(1, Math.ceil(length / 53));
    const to = steps === 1 ? this.trail.shift()! : {
      x: mix(this.position.x, goal.x, 1 / steps),
      y: mix(this.position.y, goal.y, 1 / steps)
    };
    this.jump(to, duration);
  }

  private retreat() {
    this.enter("retreat");
    // Retrace the actual hops, including any approach to Freia.
    this.trail = this.wayBack.reverse();
    this.wayBack = [];
  }

  private meet(cat: Point) {
    const side = this.position.x < cat.x ? -1 : 1;
    // Align their noses using offsets from each animal's paws.
    const dx = 32 + 27 * rabbitScale;
    const noseY = 40 * rabbitScale - 58;
    for (const dy of [noseY, -18, -8, 0]) {
      const to = { x: cat.x + side * dx, y: cat.y + dy };
      if (!clearLine(this.position, to)) continue;
      this.enter("approach");
      this.trail = [to];
      return;
    }
    this.retreat();
  }

  // A placed carrot stays in the save until the last bite. If Freia goes
  // elsewhere, the next attempt starts at the den when she comes back.
  private meal(dt: number, cat: Point, moving: boolean) {
    if (distance(cat, feedingSpot) > 170) {
      if (this.phase !== "hidden" || this.mealWait) this.hide();
      return;
    }
    if (this.phase !== "hungry" && this.phase !== "eat") {
      if (this.phase !== "hidden") this.hide();
      this.mealWait += dt;
      if (this.mealWait < 1.35) return;
      this.spot = berryDen;
      this.lastSpot = berryDen;
      this.position = berryDen.den;
      this.trail = [...berryDen.via, berryDen.rest];
      this.enter("hungry");
      this.jump(berryDen.edge, .42);
    } else if (this.hop) {
      this.advanceHop(this.hop, dt);
    } else if (this.phase === "hungry") {
      if (this.wait > 0 || this.age < 1.65) return;
      if (this.trail.length) this.follow(.36);
      else {
        this.left = false;
        this.enter("eat");
      }
    } else if (this.age >= biteInterval * (bites + .75)) {
      this.mealWait = 0;
      this.untilVisit = this.delay();
      const gap = distance(this.position, cat);
      if (!moving && gap > 48 && gap < 165) this.meet(cat);
      else this.retreat();
      return "fed";
    } else if (this.eaten > Math.floor((this.age - dt) / biteInterval)) return "bite";
  }

  advance(dt: number, cat: Point, moving: boolean, powered: boolean,
    food: Pick<GameSave["minner"], "rabbitFed" | "carrot">, cameraX = world.width / 2, halfWidth = world.width / 2) {
    this.age += dt;
    this.wait -= dt;
    for (const print of this.prints) print.age += dt;
    while (this.prints.length && this.prints[0].age > 7) this.prints.shift();
    if (food.carrot === "snow") return this.meal(dt, cat, moving);
    if (this.phase === "hungry" || this.phase === "eat") this.hide();
    if (!food.rabbitFed) return;
    this.untilVisit -= dt;
    if (this.phase === "hidden") {
      if (this.untilVisit <= 0) this.emerge(cat, cameraX, halfWidth);
      return;
    }
    const gap = distance(this.position, cat);

    // A startled rabbit lands on its feet before changing direction.
    if (this.hop) {
      if (this.phase === "approach" && moving) this.startled = true;
      this.advanceHop(this.hop, dt);
      if (!this.hop && this.startled) {
        this.startled = false;
        this.retreat();
      }
      return;
    }
    if (this.phase === "retreat") {
      if (this.wait > 0) return;
      if (this.trail.length) this.jump(this.trail.shift()!, .23);
      else this.enter("hidden");
      return;
    }
    if (this.phase === "approach" || this.greeting) {
      if (moving || gap > curious + 10) return this.retreat();
      if (this.phase === "approach" && this.wait <= 0) {
        if (this.trail.length) this.follow(.35);
        else {
          this.left = cat.x < this.position.x;
          this.enter("sniff");
        }
      } else if (this.phase === "sniff" && this.age > 1.05) this.enter("friends");
      else if (this.phase === "friends" && this.age > 2.25) this.retreat();
      return;
    }
    if (gap < shy) return this.retreat();
    if (gap < curious && (this.position === this.spot.rest || this.spot.bold.includes(this.position))) {
      if (this.phase !== "listen") this.enter("listen");
      this.left = cat.x < this.position.x;
      this.still = moving ? 0 : this.still + dt;
      if (this.still >= (powered ? 2.8 : 4)) this.meet(cat);
      return;
    }
    if (this.phase === "listen") this.enter("rest", 2);
    if (this.wait > 0) return;
    if (this.phase === "peek" && this.age >= 1.8) {
      this.enter("explore");
      this.trail = [...this.spot.via, this.spot.rest];
      const bold = this.spot.bold;
      if (powered) this.trail.push(bold[Math.floor(this.random() * bold.length)]);
    } else if (this.phase === "explore") {
      if (this.trail.length) this.follow(.36);
      else this.enter("wash", 2.5);
    } else if (this.phase === "wash") this.enter("rest", (powered ? 7 : 4) + this.random() * 3);
    else if (this.phase === "rest") this.retreat();
  }
}
