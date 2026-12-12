import { withBase } from "../../../shared/basePath";
import type { Frame, Journey } from "../../../universe/travel/journey";
import { mix, smooth } from "../../../universe/travel/light";
import { nightSky } from "../../../universe/travel/nightSky";
import { giftProgress, powerProgress } from "../progress";
import { globe, type GlobeView } from "./globe";
import { landscapeUrl, loadNight } from "../map/night";
import { landing } from "./landing";
import { mysteryFor, mysteryInSky, starlight, type Mystery } from "./mysteries";
import { railway } from "./railway";
import { trainSounds } from "./trainSounds";
import { windowFrame, type Visitor } from "./window";

const watchedKey = "ani_minner_winter_warp_seen";
// Give returning travellers one full viewing of the longer crossing.
const edition = "night-wide";
let watched = false;

function firstTrip() {
  try {
    return !watched && localStorage.getItem(watchedKey) !== edition;
  } catch {
    return !watched;
  }
}

function onWatched() {
  watched = true;
  try {
    localStorage.setItem(watchedKey, edition);
  } catch {
    // The in-memory flag lasts until the next page load.
  }
}

function surprise(opened: boolean) {
  const roll = Math.random();
  let message: string | undefined;
  let visitor: Visitor;
  if (!opened) {
    if (roll < 0.14) message = "Destination confirmed. Winter clothing recommended.";
  } else if (roll < 0.08) visitor = "paw";
  else if (roll < 0.16) visitor = "eyes";
  else if (roll < 0.22) message = "Passengers: 2 · Seats: 1 · Freia has made her own arrangements.";
  else if (roll < 0.28)
    message = "Additional passenger detected. Passenger refuses to sit anywhere except the roof.";
  return { message, visitor, mystery: mysteryFor(roll) };
}

function space(
  frame: Frame,
  landscape: GlobeView,
  portrait: HTMLImageElement,
  visitor: Visitor,
  mystery?: Mystery
) {
  const { c, w, h, time: t } = frame;
  const inside = t >= 5.97;
  const turn = smooth(4.84, 6.19, t);
  const focus = { x: w * mix(1.13, 0.56, turn), y: h * mix(0.66, 0.41, turn) };
  const speed = smooth(3.9, 5.26, t) * smooth(8.67, 7.1, t);
  const distance = 0.08 * Math.max(0, t - 2.44) + 0.8 * Math.max(0, t - 4.15);
  nightSky(frame, focus, distance, speed, starlight(mystery, t));
  mysteryInSky(frame, mystery);
  if (t > 1.84 && t < 8.43) railway(frame, inside);
  if (inside) {
    globe(frame, landscape);
    windowFrame(frame, visitor, portrait);
  }
  // A dark reflection of the carriage interior hides the cut through the glass.
  if (t > 5.81 && t < 6.14) {
    c.save();
    c.globalAlpha = smooth(5.81, 5.965, t) * smooth(6.14, 5.975, t);
    c.fillStyle = "#111";
    c.fillRect(0, 0, w, h);
    const sweep = ((t - 5.81) / 0.33) * w * 1.65 - w * 0.36;
    const glint = c.createLinearGradient(sweep - w * 0.32, 0, sweep + w * 0.32, h * 0.15);
    glint.addColorStop(0, "#d6be9800");
    glint.addColorStop(0.38, "#d6be981c");
    glint.addColorStop(0.43, "#d6be982e");
    glint.addColorStop(1, "#d6be9800");
    c.fillStyle = glint;
    c.fillRect(0, 0, w, h);
    c.restore();
  }
}

export function winterJourney(path: string): Journey {
  const opened = giftProgress.reached();
  const { message, visitor, mystery } = surprise(opened);
  const landscape: GlobeView = { powered: powerProgress.reached(), day: new Image() };
  if (landscape.powered) landscape.day.src = landscapeUrl;
  else void loadNight().then(night => { landscape.night = night; }).catch(() => {
    // WinterMap owns the retry controls if a map asset failed to load.
  });
  const portrait = new Image();
  portrait.src = withBase("/images/worlds/minner/freia-sit.webp");
  // Keep the one-second stamp in real time. Camera and sound share cues
  // from 1 to 10 so the first light appears on the same note in both cuts.
  const duration = firstTrip() ? 18 : 12;
  const lastCue = 10;
  const cloudCover = 8.73;
  const secondsPerCue = (duration - 1) / (lastCue - 1);
  const at = (cue: number) => 1 + (cue - 1) * secondsPerCue;
  return {
    path,
    duration,
    message,
    sound: (score) => trainSounds(score, at, mystery),
    waitAt: at(cloudCover),
    onWatched,
    paint(frame) {
      const time = frame.time <= 1 ? frame.time : 1 + (frame.time - 1) / secondsPerCue;
      const scene = { ...frame, time };
      if (time < cloudCover) space(scene, landscape, portrait, visitor, mystery);
      if (time > 7.97) landing(scene, frame.elapsed - frame.time);
    }
  };
}
