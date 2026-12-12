// All times use the map's clock in seconds. A new stroke can prolong a
// belly rub, but it shouldn't replay the initial flop.
const maxGap = 1.2;
const rollDuration = 3.2;
const flopDuration = .55;

export type Petting = {
  last: number;
  strokes: number;
  rollStart?: number;
};

export function isRolling(pets: Petting | undefined, time: number) {
  return pets?.rollStart !== undefined && time < pets.last + rollDuration;
}

export function petAgain(pets: Petting | undefined, time: number): Petting {
  if (pets && isRolling(pets, time)) {
    const remaining = pets.last + rollDuration - time;
    // If she's already sitting up, reverse that movement from the same pose.
    const rollStart = remaining < flopDuration ? time - remaining : pets.rollStart;
    return { ...pets, last: time, rollStart };
  }
  const strokes = pets && time - pets.last <= maxGap ? pets.strokes + 1 : 1;
  return { last: time, strokes, rollStart: strokes === 3 ? time : undefined };
}

// Frames 0–4 lower her shoulder. On her back she curls up, stretches
// and relaxes, lingering a little longer in the curled-up poses.
const wriggle = [5, 5, 8, 6, 6, 8, 5, 7, 7, 7, 5, 8, 5, 5];

export function rollFrame(pets: Petting | undefined, time: number, animate: boolean) {
  if (pets?.rollStart === undefined || !isRolling(pets, time)) return;
  if (!animate) return 5;
  const elapsed = Math.max(0, time - pets.rollStart);
  const remaining = pets.last + rollDuration - time;
  const tilt = Math.min(elapsed, remaining);
  if (tilt < flopDuration) return Math.floor(tilt / flopDuration * 5);
  const beat = Math.floor((elapsed - flopDuration) / .15);
  return wriggle[beat % wriggle.length];
}
