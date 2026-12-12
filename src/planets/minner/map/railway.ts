import { smooth } from "../../../universe/travel/light";
import { trainAngle, tripDuration } from "./train";

export const ignition = 2.4;
export const firstReturn = 22;
export const dawnDuration = 6.6;
const chimes = [
  [0.78, 330],
  [1.16, 392],
  [1.57, 494],
  [2.14, 988],
  [2.58, 659],
  [3.02, 784],
  [3.46, 988],
  [4.12, 494],
  [4.82, 659]
];

type Phase = "dormant" | "restoring" | "awakening" | "powered" | "ride" | "alone";

// The same track and carriage positions serve both the first lap and later trips.
// Only advancing through the entire first lap can trigger the lights.
export class Railway {
  phase: Phase;
  seconds = 0;

  constructor(powered: boolean) {
    this.phase = powered ? "powered" : "dormant";
  }

  get running() {
    return this.phase !== "powered" && this.phase !== "dormant";
  }

  get powered() {
    return this.phase === "powered" || this.phase === "ride" || this.phase === "alone";
  }

  get riding() {
    return this.running && this.phase !== "alone";
  }

  get elapsed() {
    if (this.phase === "restoring") {
      return (tripDuration * Math.max(0, this.seconds - ignition)) / (firstReturn - ignition);
    }
    return this.running && this.powered ? this.seconds : tripDuration;
  }

  get angle() {
    return trainAngle(this.elapsed);
  }

  // The engine rocks against the brake before it starts to pull the cars.
  startOffset() {
    if (this.phase !== "restoring" || this.seconds >= ignition) return 0;
    const t = this.seconds - Math.min(2, Math.floor(this.seconds / 0.76)) * 0.76;
    return 3 * Math.sin(22 * t) * Math.exp(-6 * t);
  }

  get dawn() {
    return this.phase === "awakening" ? this.seconds : 0;
  }

  get engineOn() {
    return this.phase !== "dormant" && (this.phase !== "restoring" || this.seconds >= 1.55);
  }

  get warmth() {
    return this.powered ? 1 : smooth(4.25, 5.8, this.dawn);
  }

  // The timeline game can call this when the last memory is in place.
  startFirstLap() {
    if (this.phase === "dormant") this.change("restoring");
  }

  depart(withFreia: boolean) {
    if (this.phase === "powered") this.change(withFreia ? "ride" : "alone");
  }

  stop() {
    if (this.phase === "restoring") this.change("dormant");
    else if (this.running) this.change("powered");
  }

  advance(dt: number, sound: (note: "start" | "wheel" | "steam" | number) => void) {
    if (!this.running) return;
    const previous = this.seconds;
    const joint = Math.floor((18 * this.angle) / Math.PI);
    this.seconds += dt;
    if (this.phase === "restoring") {
      if (previous < 0.76 && this.seconds >= 0.76) sound("start");
      if (previous < 1.55 && this.seconds >= 1.55) sound("steam");
      if (joint !== Math.floor((18 * this.angle) / Math.PI)) sound("wheel");
      if (this.seconds >= firstReturn) this.change("awakening");
    } else if (this.phase === "awakening") {
      for (const [at, hz] of chimes) if (previous < at && this.seconds >= at) sound(hz);
      if (this.seconds >= dawnDuration) this.change("powered");
    } else if (this.seconds >= tripDuration) {
      this.change("powered");
    }
  }

  private change(phase: Phase) {
    this.phase = phase;
    this.seconds = 0;
  }
}
