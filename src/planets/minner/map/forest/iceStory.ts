import { smooth } from "../../../../universe/travel/light";

export const question = "wanna go for a hike?";
const revealDelay = 8;
export const revealDuration = 10;
export const slideDuration = 6;
const pushOff = 4;
const reactionDuration = 1.5;
export const gustStart = pushOff - 1.1;

// The gust arrives from the left, reaches the fawn as it slips, and
// fades before Freia looks back. Use the same clock on wide screens.
export function lakeGust(t: number) {
  return smooth(gustStart, pushOff, t) * smooth(5.65, 4.24, t);
}

// Count only time spent looking at the lake during this visit.
export class IceStory {
  reading = false;
  private elapsed = 0;
  private visitorTime?: number;
  private extraGlide = 0;

  closeReceipt(seen: boolean, aspect: number, random = Math.random) {
    this.reading = false;
    // Closing a second time resumes the same visit, even on a missed roll.
    if (this.visitorTime !== undefined) return;
    // Lock in the pace for this visit so resizing never rewinds the glide.
    this.extraGlide = 1.6 * smooth(.6, 1.5, aspect);
    if (seen && random() >= .5) {
      this.visitorTime = -Infinity;
      return;
    }
    const delay = 10 + 5 * random();
    this.visitorTime = -delay;
    // If the receipt was read first, bring the writing forward just enough
    // to show all ten seconds before the fawn arrives.
    this.elapsed = Math.max(this.elapsed, revealDelay + revealDuration - delay);
  }

  advance(dt: number, reduced = false) {
    if (this.reading) return;
    this.elapsed += dt;
    if (reduced || this.visitorTime === undefined) return;
    this.visitorTime += dt;
  }

  get visitor() {
    const t = this.visitorTime;
    if (t === undefined || t < 0) return undefined;
    if (t <= pushOff) return t;
    // Stretch only the exit on the shared animation clock. Freia follows
    // the turn and blinks at her usual speed once the fawn is offscreen.
    const end = slideDuration + this.extraGlide;
    if (t < end) return pushOff + (t - pushOff) * (slideDuration - pushOff) / (end - pushOff);
    if (t < end + reactionDuration) return t - this.extraGlide;
    return undefined;
  }

  get age() { return this.elapsed - revealDelay; }

  get message() {
    return this.age >= 0 && this.age < revealDuration ? question : "";
  }
}
