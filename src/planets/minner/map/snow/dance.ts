import { ramp, smooth } from "../../../../universe/travel/light";

export const revealTime = 1.25;

// Seconds since Olaf took shape. The feet, notes, snow and
// rabbit follow the same beats, even when the frame rate changes.
const first = .56;
const beat = .4;
export const kicks = [first, first + beat, first + 2 * beat, first + 3 * beat];
export const takeoff = first + 4.6 * beat;
export const landing = takeoff + .56;
export const gifts = [landing + .64, landing + 1.32];
export const finaleEnd = gifts[1] + 1.36;

export const danceSounds = [
  [.34, "snow"],
  ...kicks.map((start, i) => [start + .08, [988, 1109, 1318, 1109][i]] as const),
  [takeoff, 1318], [takeoff + .17, 1661], [landing, "packSnow"],
  [gifts[0], 988], [gifts[1], 1318]
] as const;

function pulse(t: number, start: number, peak: number, end: number) {
  return smooth(start, peak, t) * smooth(end, peak, t);
}

export function dance(t: number) {
  const inhale = pulse(t, 0, .22, .34);
  const sneeze = pulse(t, .22, .36, first);
  let kick = 0;
  let rock = 0;
  let bunny = 0;
  for (const [i, start] of kicks.entries()) {
    const direction = i % 2 ? 1 : -1;
    // Shift onto the supporting foot before the other heel swings out.
    rock += direction * pulse(t, start - .06, start + .14, start + .34);
    kick += (i < 2 ? .74 : 1) * direction * pulse(t, start, start + .19, start + .38);
    if (i % 2) bunny += pulse(t, start, start + .15, start + .32);
  }
  const p = ramp(takeoff, landing, t);
  const air = 4 * p * (1 - p);
  const bend = pulse(t, takeoff - .26, takeoff - .09, takeoff)
    + pulse(t, landing, landing + .09, landing + .34);
  const reach = smooth(takeoff - .13, takeoff + .13, t) * smooth(landing + .28, landing - .05, t);
  const bow = smooth(3.24, 3.74, t) * smooth(4.96, 4.32, t);
  return {
    kick, air, bow, sneeze, bunny: bunny + air,
    shift: -7 * rock,
    lift: air * 17,
    squash: .12 * bend + .07 * sneeze - .025 * Math.abs(kick),
    lean: -.16 * rock + .12 * inhale - .22 * sneeze + .08 * air,
    tilt: .17 * kick - .16 * sneeze - .1 * air,
    raise: .55 * reach - .54 * bend + .34 * sneeze,
    blink: t < .16 || sneeze > .42 || air > .72 || bow > .52,
  };
}
export type DancePose = ReturnType<typeof dance>;
