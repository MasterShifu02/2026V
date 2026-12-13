import { distance, world, type Point } from "./world";

// Tips of snowy boughs on winter.webp and the clearing below each one.
export const reachableBranches = [
  { tip: { x: 319, y: 104 }, ground: { x: 331, y: 342 } },
  { tip: { x: 833, y: 108 }, ground: { x: 806, y: 269 } },
  { tip: { x: 950, y: 89 }, ground: { x: 929, y: 293 } },
  { tip: { x: 1074, y: 126 }, ground: { x: 1045, y: 298 } },
  { tip: { x: 1116, y: 253 }, ground: { x: 1084, y: 394 } },
  { tip: { x: 157, y: 357 }, ground: { x: 172, y: 494 } },
  { tip: { x: 113, y: 470 }, ground: { x: 164, y: 598 } }
];

// The two low branches at the foot of the map are beyond Freia's path.
const branches = [
  ...reachableBranches,
  { tip: { x: 234, y: 786 }, ground: { x: 265, y: 901 } },
  { tip: { x: 941, y: 944 }, ground: { x: 881, y: 1066 } }
];

type Branch = typeof branches[number];
export const crownHeight = 77;
export const loosenTime = .55;
export const shakeTime = 1.95;
const gravity = 720;

class SnowDrop {
  age = 0;
  readonly headTime: number;
  readonly groundTime: number;
  hit = false;

  constructor(readonly tip: Point, readonly ground: Point) {
    const height = ground.y - tip.y;
    this.headTime = loosenTime + Math.sqrt(2 * (height - crownHeight) / gravity);
    this.groundTime = loosenTime + Math.sqrt(2 * height / gravity);
  }

  get reaction() {
    return this.hit ? this.age - this.headTime : undefined;
  }

  advance(dt: number, cat: Point, idle: boolean) {
    const before = this.age;
    this.age += dt;
    // Check once as the clump passes ear height. A missed drop keeps falling.
    if (before < this.headTime && this.age >= this.headTime) {
      this.hit = idle && distance(cat, this.ground) < 18;
    }
    if (this.hit) return !idle || this.age >= this.headTime + shakeTime + 1;
    return this.age >= this.groundTime + .9;
  }
}

export type { SnowDrop };

export class BranchSnow {
  drop?: SnowDrop;
  private last?: Branch;
  private under?: Branch;
  private still = 0;
  private cooldown = 0;
  private ambient: number;

  constructor(private readonly random = Math.random) {
    this.ambient = 6 + random() * 5;
  }

  advance(dt: number, cat: Point, idle: boolean, cameraX = world.width / 2, halfWidth = world.width / 2) {
    this.ambient -= dt;
    this.cooldown -= dt;
    if (this.drop) {
      if (this.drop.advance(dt, cat, idle)) this.drop = undefined;
      return;
    }

    const near = reachableBranches.find(b => distance(cat, b.ground) < 37 && cat.y - b.tip.y > crownHeight + 36);
    if (near !== this.under || !idle) this.still = 0;
    this.under = near;
    if (near && idle && this.still < 1.2 && this.cooldown <= 0) {
      this.still += dt;
      // Fix the landing point now, so Freia can still dodge the snow.
      if (this.still >= 1.2) this.release(near, { ...cat });
      return;
    }
    if (this.ambient > 0) return;
    const visible = branches.filter(b => b !== this.last && distance(cat, b.ground) > 70 &&
      Math.abs(b.ground.x - cameraX) < halfWidth - 15);
    if (visible.length) {
      const branch = visible[Math.floor(this.random() * visible.length)];
      this.release(branch, branch.ground);
    } else this.ambient = 2;
  }

  private release(branch: Branch, ground: Point) {
    this.drop = new SnowDrop(branch.tip, ground);
    this.last = branch;
    this.ambient = 16 + this.random() * 14;
    this.cooldown = 8;
  }
}
