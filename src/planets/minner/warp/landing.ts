import type { Frame } from "../../../universe/travel/journey";
import { forest } from "./forest";
import { dot, glow, line, mix, random, smooth, star, tau } from "../../../universe/travel/light";

const rng = random(9451);
const flakes = Array.from({ length: 380 }, () => ({ x: rng(), y: rng(), depth: rng(), drift: rng() - 0.5 }));

function lastFlake({ c, w, h, time: t, target }: Frame) {
  if (!target || t < 8.84) return;
  const p = smooth(8.84, 9.93, t);
  const endX = target.x + target.width * 0.5,
    endY = target.y + target.height * 0.21;
  const r = Math.min(w, h) * mix(0.022, 0.011, p);
  const x = mix(w * 0.62, endX, p) + Math.sin(tau * p) * r * 2;
  const y = mix(h * 0.16, endY, p);
  c.save();
  c.globalAlpha *= smooth(8.84, 9.07, t) * smooth(10, 9.92, t);
  c.translate(x, y);
  c.rotate(p * Math.PI);
  glow(c, 0, 0, r * 3, "#d6fcff", 0.77);
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6);
    line(c, { x: 0, y: 0 }, { x: 0, y: -r }, "#ffffff", r * 0.13);
    for (const side of [-1, 1])
      line(c, { x: 0, y: -r * 0.5 }, { x: side * r * 0.27, y: -r * 0.74 }, "#ffffff", r * 0.1);
  }
  if (p > 0.91) {
    glow(c, 0, 0, r * 6, "#ffb443", smooth(0.91, 1, p));
    star(c, 0, 0, 2.6 * r * smooth(0.91, 1, p), "#fff6c5");
  }
  c.restore();
}

// Angular velocity falls away as the last light trails turn into falling snow.
export function landing(frame: Frame, wait: number) {
  const { c, w, h, time: t } = frame;
  // A slow map can hold the camera in the mist. The snow still settles
  // and the pine trees come into view while the map loads behind them.
  const weather = t + wait;
  const mist = smooth(8.13, 8.73, t) * smooth(9.67, 8.82, t);
  const fly = smooth(8.51, 9.75, t);
  c.save();
  c.globalAlpha = mist;
  const cloud = c.createLinearGradient(0, 0, 0, h);
  cloud.addColorStop(0, "#202c47");
  cloud.addColorStop(0.51, "#849cbd");
  cloud.addColorStop(1, "#445471");
  c.fillStyle = cloud;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = smooth(8.71, 9.09, weather) * smooth(9.69, 9.21, t);
  forest(c, w, h, fly);
  c.restore();
  const ease = smooth(7.97, 9.07, weather);
  c.save();
  for (const f of flakes) {
    const zoom = 0.5 + ease * (0.56 + f.depth);
    const x = w * (0.52 + (f.x - 0.52) * zoom) + f.drift * 45 * (weather - 8.45);
    const y =
      (h * (0.41 + (f.y - 0.41) * zoom) + f.depth * (54 * (weather - 8.45) + 16 * (frame.elapsed - 2)) + h) % h;
    if (x < 0 || x > w || y < 0 || y > h) continue;
    c.globalAlpha = smooth(8.11, 8.71, t) * smooth(9.88, 9.28, t) * (0.47 + 0.5 * f.depth);
    const r = (0.62 + f.depth ** 3 * 3.8) * Math.max(0.72, Math.min(w, h) / 770);
    if (ease < 1)
      line(
        c,
        { x, y },
        { x: mix(x, w * 0.52, 0.125 * (1 - ease)), y: mix(y, h * 0.41, 0.125 * (1 - ease)) },
        "#bce9ff",
        r * 0.8
      );
    dot(c, x, y, r, "#f8fdff");
    if (f.depth > 0.94) glow(c, x, y, r * 3, "#cdf2ff", 0.5);
  }
  c.restore();
  lastFlake(frame);
}
