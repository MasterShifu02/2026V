import type { Frame } from "../../../universe/travel/journey";
import { dot, glow, mix, random, smooth, star, tau } from "../../../universe/travel/light";
import { drawTrain, trainAngle } from "../map/train";
import { lastLamp, type Night } from "../map/night";
import { drawLights } from "../map/weather";
import { track, world } from "../map/world";
import { drawOrnaments, ornamentsFor } from "../memories/ornaments";

const rng = random(867);
const snow = Array.from({ length: 120 }, () => ({ x: rng() * 2 - 1, y: rng(), r: rng() }));

export type GlobeView = { powered: boolean; day: HTMLImageElement; night?: Night; ornaments: ReturnType<typeof ornamentsFor> };

export function globe({ c, w, h, time: t }: Frame, { powered, day, night, ornaments }: GlobeView) {
  if (t < 6.46) return;
  const size = Math.min(w, h);
  const house = smooth(6.78, 7.38, t);
  const reveal = smooth(7.09, 7.91, t);
  const emerge = smooth(7.38, 7.99, t);
  const dive = smooth(7.99, 9.02, t);
  const r = (size * (0.051 + 0.117 * house + 0.112 * smooth(7.23, 8.07, t))) / (1 - 0.92 * dive);
  const k = (2 * r) / world.height;
  const [xLight, yLight] = powered ? [634, 209] : lastLamp;
  const lightX = (xLight - track.x) * k;
  const lightY = (yLight - track.y) * k;
  c.save();
  c.translate(mix(w * 0.561, w * 0.5, dive), mix(h * 0.414, h * 0.5, dive));
  glow(c, 0, 0, 1.85 * r, "#5585cc", 0.48 * emerge);
  glow(c, -0.55 * r, -0.5 * r, r, "#dbeaff", 0.25 * emerge);
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.clip();
  const landscape = powered && day.naturalWidth ? day : night?.background;
  if (landscape && house > 0) {
    c.save();
    c.scale(k, k);
    c.translate(-track.x, -track.y);
    c.drawImage(landscape, 0, 0);
    if (powered) drawLights(c, t);
    else night?.lights(c, t, 0);
    drawOrnaments(c, ornaments, powered, 0, t);
    drawTrain(c, trainAngle(powered ? 10.27 + (t - 6.74) * 1.83 : 0), t, {
      engineOn: powered,
      warmth: powered ? 1 : 0
    });
    c.restore();

    // Follow the last lantern until the first full lap restores the house.
    const radius = r * (0.01 + 0.54 * house + 1.75 * reveal);
    const shade = c.createRadialGradient(lightX, lightY, radius * 0.3, lightX, lightY, radius);
    shade.addColorStop(0, "#11111100");
    shade.addColorStop(0.66, "#111111a6");
    shade.addColorStop(1, "#111111");
    c.fillStyle = shade;
    c.globalAlpha = 1 - smooth(7.5, 7.92, t);
    c.fillRect(-r, -r, r * 2, r * 2);
    c.globalAlpha = 1;
  }
  c.globalAlpha = emerge;
  for (const flake of snow) {
    const y = ((flake.y + t * (0.12 + 0.15 * flake.r)) % 1) * 2 - 1;
    dot(c, flake.x * r, y * r, r * (0.002 + 0.009 * flake.r), "#ffffffcc");
  }
  const glass = c.createRadialGradient(0, -r * 0.035, r * 0.18, 0, 0, r);
  glass.addColorStop(0, "#a9e5ff00");
  glass.addColorStop(0.58, "#93cfff0d");
  glass.addColorStop(0.86, "#0b225e84");
  glass.addColorStop(0.96, "#254aa78c");
  glass.addColorStop(1, "#bdf5ffeb");
  dot(c, 0, 0, r, "#172f6014");
  c.fillStyle = glass;
  c.fillRect(-r, -r, r * 2, r * 2);
  const sheen = c.createLinearGradient(-r * 0.7, -r * 0.8, -r * 0.37, -r * 0.31);
  sheen.addColorStop(0, "#ffffffa0");
  sheen.addColorStop(1, "#d5fffe00");
  c.fillStyle = sheen;
  c.beginPath();
  c.ellipse(-0.51 * r, -0.52 * r, r * 0.49, r * 0.19, -0.78, 0, tau);
  c.fill();
  c.restore();
  const beacon = smooth(6.46, 6.81, t) * smooth(7.61, 7.06, t);
  if (beacon > 0) {
    c.save();
    c.globalAlpha = beacon;
    const bulb = Math.max(2, size * 0.005) * (1 + 0.11 * Math.sin(t * 17));
    glow(c, lightX, lightY, bulb * 12, "#ff8a28", 0.69);
    glow(c, lightX, lightY, bulb * 4, "#ffcf77");
    dot(c, lightX, lightY, bulb, "#fff2b7");
    star(c, lightX, lightY, bulb * 3.7, "#ffe7af");
    c.restore();
  }
  c.globalAlpha = emerge;
  for (const [radius, a, b, thickness, color] of [
    [1, 0, tau, 0.008, "#d5ffff"],
    [0.939, 3.32, 4.28, 0.021, "#e8ffffcc"],
    [0.932, 0.68, 1.71, 0.012, "#abedff9c"],
    [0.975, 5.2, 5.79, 0.009, "#ffeed6"],
    [0.976, 1.93, 2.74, 0.008, "#fff4c3"]
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = Math.max(0.8, r * thickness);
    c.beginPath();
    c.arc(0, 0, r * radius, a, b);
    c.stroke();
  }
  c.rotate(-0.32);
  for (let i = 0; i < 2; i++) {
    const near = i === 1;
    c.lineWidth = r * (near ? 0.009 : 0.004);
    c.strokeStyle = near ? "#ffe8acdf" : "#ffeecc8c";
    c.beginPath();
    c.ellipse(0, 0, 1.32 * r, 0.245 * r, 0, near ? 0 : Math.PI, near ? Math.PI : tau);
    if (!near) {
      c.save();
      c.beginPath();
      c.rect(-2 * r, -r, 4 * r, 2 * r);
      c.arc(0, 0, r, 0, tau);
      c.clip("evenodd");
      c.beginPath();
      c.ellipse(0, 0, 1.32 * r, 0.245 * r, 0, Math.PI, tau);
      c.stroke();
      c.restore();
    } else c.stroke();
  }
  const a = (t - 7.24) * 1.61;
  const x = Math.cos(a) * r * 1.32,
    y = Math.sin(a) * r * 0.245;
  glow(c, x, y, r * 0.22, "#ffaf40");
  star(c, x, y, r * 0.105, "#fff5bd");
  glow(c, -r * 0.6, -r * 0.8, r * 0.32, "#c1f6ff");
  star(c, -r * 0.6, -r * 0.8, r * 0.14, "#ffffff");
  c.restore();
}
