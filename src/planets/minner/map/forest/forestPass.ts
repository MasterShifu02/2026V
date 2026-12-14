import { gate, lake } from "./trail";

export type ForestSound = "creak" | "hollow" | "snap" | "skid";
const duration = { glimpse: 1.5, crossing: 2.6 };
export type ShadowKind = keyof typeof duration;

const chance = .35;

// One roll from the gift and one on leaving the bench. Track the
// furthest point in each direction so retracing steps never replays a cue.
export class ForestPass {
  private kind?: ShadowKind;
  private snap: boolean;
  private homeward = false;
  private readonly firstSound: ForestSound;
  private readonly firstBend: number;
  private furthest = gate.y;
  private sinceSnap = Infinity;

  constructor(shadowSeen = false, private readonly random = Math.random) {
    const roll = random();
    const appears = !shadowSeen || roll < chance;
    this.snap = appears || roll < .68;
    this.firstSound = random() < .5 ? "creak" : "hollow";
    this.firstBend = gate.y + 585 + random() * 70;
    if (appears) this.kind = this.pickKind();
  }

  private pickKind(): ShadowKind {
    return this.random() < .5 ? "glimpse" : "crossing";
  }

  beginReturn() {
    if (this.homeward) return;
    this.homeward = true;
    this.furthest = lake;
    this.sinceSnap = Infinity;
    this.snap = this.random() < chance;
    this.kind = this.snap ? this.pickKind() : undefined;
  }

  get returning() {
    return this.homeward;
  }

  advance(y: number, dt: number, sound: (cue: ForestSound) => void) {
    this.sinceSnap += dt;
    const previous = this.furthest;
    let crossed: boolean;
    if (this.homeward) {
      if (y >= previous) return;
      this.furthest = y;
      const firs = gate.y + 1220;
      crossed = previous > firs && y <= firs;
    } else {
      if (y <= previous) return;
      this.furthest = y;
      if (y >= gate.y + 1260) return;
      if (previous < this.firstBend && y >= this.firstBend) sound(this.firstSound);
      const firs = gate.y + 935;
      crossed = previous < firs && y >= firs;
    }
    if (this.snap && crossed) {
      this.sinceSnap = 0;
      sound("snap");
    }
  }

  get shadow() {
    if (!this.kind || this.sinceSnap >= duration[this.kind]) return undefined;
    return { kind: this.kind, progress: this.sinceSnap / duration[this.kind] };
  }

  get inOpenSnow() {
    const shadow = this.shadow;
    return !!shadow && shadow.progress >= .25 && shadow.progress <= .75;
  }

  get listen() {
    return this.sinceSnap < 1.26 ? this.sinceSnap : undefined;
  }
}
