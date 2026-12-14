import { mix, ramp, smooth } from "../../../../universe/travel/light";
import { seatY } from "./lake";

export type Phase = "trail" | "arriving" | "seated" | "leaving";
export const arrivalDuration = 5.9;
export const departureDuration = 2.55;
export const takeoff = 3.08;
export const drop = .58;
const riseTime = .5;
const fallTime = .44;
export const touchdown = drop + fallTime;
const turnIn = .78;
const turnOut = 2.12;

// Cut to the opposite side of Freia only while both views are fully dark.
// Coordinates below are relative to the top of the seat, before camera zoom.
export function benchScene(phase: Phase, t: number) {
  const arriving = phase === "arriving";
  const leaving = phase === "leaving";
  const cut = arriving ? turnIn : turnOut;
  const veil = arriving || leaving
    ? smooth(cut - .42, cut - .04, t) * smooth(cut + .43, cut + .04, t) : 0;
  const lakeside = phase === "seated" || (arriving && t >= turnIn) || (leaving && t < turnOut);
  const approach = smooth(1.03, 2.68, t);
  const settle = smooth(3.56, arrivalDuration, t);
  const retreat = smooth(0, 1.88, t);
  const framing = arriving ? .43 * approach + .57 * settle : leaving ? 1 - retreat : 1;
  const zoom = mix(1.17, 1, framing);
  const benchY = seatY - 209 * (1 - framing);
  const light = arriving ? .09 + .91 * smooth(3.87, arrivalDuration, t) : 1;
  const snow = arriving ? smooth(0, 1.85, t) : leaving ? smooth(departureDuration, 1.24, t) : Number(lakeside);
  return { lakeside, veil, approach, benchY, zoom, light, snow };
}

// Project the forward step separately from the height of the jump. On the
// way down the front paws reach the ground before the hind legs unfold.
export function jumpPose(t: number, down: boolean) {
  const duration = down ? fallTime : riseTime;
  const flight = ramp(0, duration, t);
  const land = t - duration;
  const crouch = smooth(-.32, -.08, t) * smooth(.045, -.08, t);
  const push = smooth(-.1, .035, t) * smooth(.25, .07, t);
  const absorb = smooth(-.02, .09, land) * smooth(.35, .09, land);
  const ground = down ? 118 * flight : 118 * (1 - flight);
  const arc = (down ? 39 : 56) * 4 * flight * (1 - flight);
  const feet = ground - arc;
  const tuck = smooth(.04, .2, t) * smooth(.04, -.15, land);
  return { flight, land, crouch, push, absorb, ground, feet, tuck };
}

export type Shot = ReturnType<typeof benchScene>;
