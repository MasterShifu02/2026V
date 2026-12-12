import type { Score } from "../../../universe/travel/sound";
import { chimePartials, firstNoteHz } from "../activities/melody";
import { smooth } from "../../../universe/travel/light";
import type { Mystery } from "./mysteries";

// The clock maps each cue to its shot. Pitch stays the same on the short trip.
export function trainSounds({ tone, air, hush }: Score, at: (t: number) => number, mystery?: Mystery) {
  const rate = at(2) - at(1);
  function whistle(t: number, volume: number) {
    for (const hz of [293.66, 369.99, 440]) {
      tone(at(t), 1.34 * rate, hz * 0.969, hz * 1.024, 0.032 * volume, 0.23 * rate);
      tone(at(t + 0.37), 1.23 * rate, hz * 0.99, hz * 1.008, 0.011 * volume, 0.18 * rate);
      tone(at(t + 0.61), 1.1 * rate, hz, hz * 0.973, 0.004 * volume, 0.14 * rate);
    }
    air(at(t), 0.85 * rate, 720, 1690, 0.033 * volume, 0.13 * rate);
  }
  // Hold the silence after the stamp. The whistle arrives before the headlamp.
  whistle(1.66, 0.73);
  air(at(2.1), 3.2 * rate, 190, 390, 0.1, 0.83 * rate);
  tone(at(2.3), 3.61 * rate, 64, 47, 0.074, 0.91 * rate);
  if (mystery) hush(at(3.12), at(4.83));
  if (mystery === "otherTrain") tone(at(4.46), 0.81 * rate, 310, 255, 0.021, 0.15 * rate);
  air(at(4.01), 2.54 * rate, 174, 2100, 0.25, 1.1 * rate);
  tone(at(4.21), 2.74 * rate, 96, 31, 0.117, 0.46 * rate);
  tone(at(4.34), 2.47 * rate, 59, 34, 0.094, 0.46 * rate);

  // Keep each pair of axle clicks close together even on the longer ride.
  // Count back from the first joint felt at the window at cue 6.
  function clatter(t: number) {
    const level = (0.28 + 0.72 * smooth(4.2, 6.1, t)) * smooth(8.35, 7.21, t);
    for (const offset of [0, 0.115]) {
      const start = at(t) + offset;
      tone(start, 0.13, offset ? 131 : 152, 63, 0.071 * level, 0.005);
      air(start, 0.076, 730, 350, 0.082 * level, 0.004);
    }
  }
  for (let t = 6; t >= 2.81; t -= 0.61 - 0.23 * smooth(4, 5.95, t)) clatter(t);
  for (let t = 6.38; t < 8.26; t += 0.38) clatter(t);
  tone(at(6.17), 0.46 * rate, 239, 176, 0.011, 0.16 * rate);
  tone(at(6.18), 0.54 * rate, 244, 194, 0.008, 0.17 * rate);

  // The first note of Adi's music box as the window in the house lights up.
  for (const [harmonic, gain, duration] of chimePartials) {
    const hz = firstNoteHz * harmonic;
    tone(at(6.74), duration, hz, hz, gain * 0.84, 0.008);
  }
  air(at(7.83), 2.17 * rate, 1750, 316, 0.088, 0.66 * rate);
  whistle(8.28, 0.44);
}
