import { glow, random, smooth, tau } from "../../../../../universe/travel/light";
import { auroraRay } from "../../aurora";
import { layer, noise } from "../globe/art";

type Pen = CanvasRenderingContext2D;

// A fixed chart, in sky pixels. The same section fits the eyepiece on any display.
export const diameter = 384;
const width = 1344, height = 624;
export const home = { x: width / 2, y: height / 2 };
const radius = diameter / 2;

export function aim(x: number, y: number) {
  return {
    x: Math.max(radius, Math.min(width - radius, x)),
    y: Math.max(radius, Math.min(height - radius, y))
  };
}

// Bake the dust lanes and the tiny, distant stars once. The wisps follow a
// broken diagonal band, leaving patches of quiet sky between the bright knots.
function backdrop() {
  const c = layer(width, height);
  const rng = random(1312);
  const image = c.createImageData(width, height);
  const pixels = image.data;
  for (let x = 0; x < width; x++) {
    const u = x - home.x;
    const ridge = 246 - 122 * Math.sin(u * .006) + 28 * Math.sin(u * .012);
    const blue = .5 + .5 * Math.sin(u * .017 + 1.2);
    for (let y = 0; y < height; y++) {
      const horizon = smooth(78, height, y);
      const clouds = noise(x / 75, y / 48) + .55 * noise(x / 31, y / 23)
        + .32 * noise(x / 12, y / 9) + .18 * noise(x / 5, y / 4);
      const d = y - ridge + clouds * 72;
      const band = smooth(124, 0, Math.abs(d)) * (.3 + .7 * blue);
      const lane = smooth(4, 42, Math.abs(d - 13 + clouds * 32));
      const light = band * (.32 + lane) * Math.max(0, .43 + clouds + rng() * .23);
      const dust = rng() < band * .023 ? rng() * 56 * light : 0;
      const grain = (rng() - .5) * 3 + dust;
      const i = (y * width + x) * 4;
      pixels[i] = 4 + 14 * horizon + (45 - blue * 19) * light + grain;
      pixels[i + 1] = 9 + 37 * horizon + 30 * light + 7 * clouds + grain;
      pixels[i + 2] = 38 + 84 * horizon + 76 * light + 18 * clouds + grain;
      pixels[i + 3] = 255;
    }
  }
  c.putImageData(image, 0, 0);
  for (let i = 0; i < 2850; i++) {
    const x = Math.floor(rng() * width), y = Math.floor(rng() * height);
    c.fillStyle = rng() < .55 ? "#99ccff" : "#fff2eb";
    c.globalAlpha = .12 + .45 * rng() ** 3;
    c.fillRect(x, y, 1, 1);
  }
  return c.canvas;
}

function stars() {
  const rng = random(2412);
  const colors = ["#6eabff", "#70e7ff", "#ad91ff", "#ffcf99"];
  // Keep the window pair as a quiet landmark. Only constellations have rays.
  const points = [
    { x: home.x - 22, y: home.y - 9, r: 10, color: "#72dfff", phase: 0 },
    { x: home.x + 22, y: home.y - 19, r: 9, color: "#ffafe2", phase: 2 }
  ];
  for (let i = 0; i < 270; i++) {
    const x = Math.floor(rng() * width), y = Math.floor(rng() * height);
    const r = 2 + 4 * rng() ** 3;
    if (points.some(s => (x - s.x) ** 2 + (y - s.y) ** 2 < (r + s.r + 5) ** 2)) continue;
    points.push({ x, y, r, color: colors[Math.floor(rng() * colors.length)], phase: rng() * tau });
  }
  return points;
}

function sparkle(c: Pen, s: ReturnType<typeof stars>[number], t: number) {
  const { x, y, r, color, phase } = s;
  const pulse = .5 + .5 * Math.sin(phase + t * (1 + phase * .17));
  glow(c, x + .5, y + .5, r, color, .12 + pulse * .14);
  c.fillStyle = "#e3edff";
  c.globalAlpha = .3 + .32 * pulse;
  c.fillRect(x, y, 1, 1);
  c.globalAlpha = 1;
}

// Stretch the lake's green and pink light rays across the lower sky. Work in
// chart coordinates so a ray stays with its neighbours as the lens moves.
function aurora(c: Pen, strip: HTMLCanvasElement, left: number, time: number, far: boolean) {
  c.save();
  c.globalCompositeOperation = "lighter";
  const slant = far ? -.17 : .13;
  c.transform(1, 0, slant, 1, -slant * 400, 0);
  for (let x = left - 60; x < left + diameter + 60; x++) {
    const u = (x - home.x) * (far ? -1 : 1);
    const fold = u * .016 + Math.sin(.024 * u + time * .14) * .78
      + Math.sin(.046 * u - .18 * time) * .25 + .55 * Math.sin(.16 * time);
    const base = (far ? 375 : 416) + 27 * Math.sin(fold + 1) + 14 * Math.sin(.009 * u - time * .16);
    const wave = .5 + .5 * Math.cos(fold + .9);
    const ray = .76 + .16 * Math.sin(u * .31 + fold * 2 - time) + .08 * Math.sin(u * 1.41 + time);
    const h = 67 + 65 * wave + 30 * ray + 16 * Math.sin(u * .081 + time * .32);
    c.globalAlpha = (far ? .25 : .83) * ray * (.35 + .65 * wave);
    c.drawImage(strip, x, base - h * .86, 1, h);
  }
  c.restore();
}

export function createSky() {
  const field = backdrop(), points = stars(), strip = auroraRay();
  let meteor: { x: number; y: number; start: number } | undefined;
  return (c: Pen, center: typeof home, time: number) => {
    const left = Math.round(center.x) - radius, top = Math.round(center.y) - radius;
    c.save();
    c.translate(-left, -top);
    c.drawImage(field, left, top, diameter, diameter, left, top, diameter, diameter);
    aurora(c, strip, left, time, true);
    aurora(c, strip, left, time, false);
    for (const s of points) {
      if (Math.abs(s.x - center.x) > radius + 40 || Math.abs(s.y - center.y) > radius + 40) continue;
      sparkle(c, s, time);
    }
    // Anchor the trail in the sky, even if the telescope moves mid-flight.
    const start = 9 + Math.floor((time - 9) / 27) * 27;
    const age = time - start;
    if (age < 1.1) {
      if (meteor?.start !== start) meteor = { x: center.x + 119, y: center.y - 131, start };
      const x = meteor.x - age * 239, y = meteor.y + age * 123;
      const light = .52 * smooth(0, .28, age) * smooth(1.1, .55, age);
      glow(c, x, y, 8, "#b8efff", light);
      c.fillStyle = "#e2f9ff";
      for (let i = 0; i < 56; i++) {
        c.globalAlpha = light * (1 - i / 56) ** 2;
        c.fillRect(Math.round(x + i), Math.round(y - i * 123 / 239), 1, i < 3 ? 2 : 1);
      }
    }
    c.restore();
  };
}
