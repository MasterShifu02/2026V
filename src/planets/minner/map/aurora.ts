import { random } from "../../../universe/travel/light";
import { sheet } from "./forest/woodland";

type Pen = CanvasRenderingContext2D;
const height = 138;

function starfield(width: number) {
  const c = sheet(width, height);
  const sky = c.createLinearGradient(0, 0, 0, 138);
  sky.addColorStop(0, "#03091f");
  sky.addColorStop(.52, "#0a1638");
  sky.addColorStop(.86, "#27376b");
  sky.addColorStop(1, "#585391");
  c.fillStyle = sky;
  c.fillRect(0, 0, width, height);
  const next = random(1869);
  for (let i = 0; i < width * .52; i++) {
    const x = Math.floor(next() * width), y = Math.floor(next() * 120);
    c.fillStyle = next() < .35 ? "#b5daff" : "#faf4fe";
    c.globalAlpha = .25 + .7 * next();
    c.fillRect(x, y, 1, 1);
  }
  return c.canvas;
}

// The narrow pink lower edge, green folds and high violet tips share one
// vertical light profile. Stretching each ray gives the curtain its depth.
export function auroraRay() {
  const c = sheet(1, 128);
  const spectrum = c.createLinearGradient(0, 0, 0, 128);
  spectrum.addColorStop(0, "#8757fd00");
  spectrum.addColorStop(.27, "#ac55ff52");
  spectrum.addColorStop(.43, "#9a56f853");
  spectrum.addColorStop(.58, "#1aa99567");
  spectrum.addColorStop(.73, "#13e277ac");
  spectrum.addColorStop(.825, "#49ff85da");
  spectrum.addColorStop(.857, "#86ff9bd2");
  spectrum.addColorStop(.89, "#ff72b7bf");
  spectrum.addColorStop(.915, "#f23a9090");
  spectrum.addColorStop(1, "#bc348500");
  c.fillStyle = spectrum;
  c.fillRect(0, 0, 1, 128);
  return c.canvas;
}

function curtain(c: Pen, strip: HTMLCanvasElement, t: number, far: boolean, intensity: number) {
  const width = c.canvas.width;
  const direction = far ? -1 : 1;
  c.save();
  c.globalCompositeOperation = "lighter";
  c.transform(1, 0, far ? -.22 : -.09, 1, 0, 0);
  for (let x = 0; x < width + 32; x++) {
    const u = (x - width / 2) * direction * 1.35;
    const drift = u + 6 * t;
    const fold = drift * .015 + .94 * Math.sin(.021 * u - t * .22) + .29 * Math.sin(.048 * u + .3 * t);
    const base = (far ? 51 : 76) + 16 * Math.sin(fold) + 12 * Math.cos(u * .009 - t * .21);
    const wave = .5 + .5 * Math.sin(fold - 1.25);
    const strands = .79 + .14 * Math.sin(.34 * u + 3 * Math.sin(fold) - t) + .07 * Math.cos(1.26 * u + .82 * t);
    const h = 55 + 29 * wave + 17 * Math.cos(drift * .037) + 21 * strands;
    c.globalAlpha = intensity * (far ? .39 : .94) * strands * (.28 + .72 * wave);
    c.drawImage(strip, x, base - .86 * h, 1, h);
  }
  c.restore();
}

function pair(c: Pen, t: number) {
  for (const sign of [-1, 1]) {
    const x = Math.round(c.canvas.width / 2) + sign * 8;
    const y = 22 - sign * 3;
    const glow = c.createRadialGradient(x, y, 0, x, y, 9);
    glow.addColorStop(0, sign < 0 ? "#9deaff8a" : "#ffb4e292");
    glow.addColorStop(.45, "#afbcff2c");
    glow.addColorStop(1, "#afbcff00");
    c.fillStyle = glow;
    c.fillRect(x - 9, y - 9, 18, 18);
    c.fillStyle = "#fffdef";
    c.globalAlpha = .6 + .3 * Math.sin(t * 1.5 + sign);
    c.fillRect(x - 3, y, 7, 1);
    c.fillRect(x, y - 4, 1, 9);
    c.globalAlpha = 1;
    c.fillRect(x, y, 1, 1);
  }
}

export function northernLights(width: number) {
  const c = sheet(width, height);
  const stars = starfield(width), strip = auroraRay();
  return (time: number, intensity: number) => {
    c.drawImage(stars, 0, 0);
    curtain(c, strip, time + 15, true, intensity);
    curtain(c, strip, time, false, intensity);
    pair(c, time);
    return c.canvas;
  };
}
