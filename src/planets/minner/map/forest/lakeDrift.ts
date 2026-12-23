import { random, smooth } from "../../../../universe/travel/light";
import { sheet } from "./woodland";

type Pen = CanvasRenderingContext2D;
const duration = 3.4;

// Several shallow ribbons shear past one another as the powder lifts.
// Keep each wisp and grain stable between frames and during a pause.
export function spindrift(seed: number) {
  const next = random(seed);
  const c = sheet(156, 40);
  c.fillStyle = "#bee2fc";
  for (let i = 0; i < 58; i++) {
    const x = 34 + next() * 88;
    const y = 20 + (next() + next() - 1) * 16;
    const length = Math.floor(11 + next() * 23);
    const bend = 1 + next() * 3;
    const phase = next() * Math.PI * 2;
    for (let j = -length; j <= length; j++) {
      const p = j / length;
      const height = y + bend * Math.sin(phase + p * 2);
      c.globalAlpha = (1 - p * p) * (.024 + next() * .047);
      c.fillRect(Math.round(x + j), Math.round(height), 1, 1 + Math.floor(next() * 3));
    }
  }
  return c.canvas;
}

export function lakeDrift(width: number, height: number) {
  const next = random(773);
  const wisps = [spindrift(39), spindrift(95), spindrift(18)];
  const grains = Array.from({ length: 116 }, () => ({
    x: (next() + next() - 1) * 67, y: (next() + next() - 1) * 19,
    speed: next() - .5, phase: next() * Math.PI * 2, size: 1 + Math.floor(5 * next() ** 4)
  }));

  // The ragged edge of the snow and the moving powder share a position.
  // Only the exposed part of the lettering is copied to the lake.
  const edge = sheet(width * 2 + 120, height);
  for (let row = 0; row < height; row++) {
    const x = width + 60 + 7 * Math.sin(row * .54) + next() * 6;
    const fade = edge.createLinearGradient(x - 23, 0, x + 12, 0);
    fade.addColorStop(0, "#fff");
    fade.addColorStop(1, "#fff0");
    edge.fillStyle = fade;
    edge.fillRect(0, row, edge.canvas.width, 1);
  }

  return (c: Pen, letters: Pen, x: number, y: number, age: number) => {
    if (age >= duration) return;
    const front = (age / duration) * (width + 120) - 60;
    letters.globalAlpha = 1;
    letters.globalCompositeOperation = "destination-in";
    letters.drawImage(edge.canvas, Math.round(front - width - 60), 0);

    const breeze = smooth(0, .65, age) * smooth(duration, 2.55, age);
    c.save();
    c.globalCompositeOperation = "screen";
    c.translate(x + front + 8, y + height / 2);
    for (const [i, wisp] of wisps.entries()) {
      const shear = (i - 1) * (age * 19 - 14);
      c.globalAlpha = breeze * (.84 - .1 * i);
      c.drawImage(wisp, Math.round(shear) - 78, Math.round(3 * Math.sin(age * 2 + i * 2)) - 20);
    }
    c.fillStyle = "#d7eeff";
    for (const grain of grains) {
      const lift = Math.sin(grain.phase + age * (3 + grain.speed));
      c.globalAlpha = breeze * (.25 + .2 * lift);
      c.fillRect(Math.round(grain.x + grain.speed * (age - 1.5) * 48),
        Math.round(grain.y - 3 * lift), grain.size, 1);
    }
    c.restore();
  };
}
