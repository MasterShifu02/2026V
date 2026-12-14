import { lamps, world, type Point } from "./world";
import type { WinterWind } from "./wind";

type Pen = CanvasRenderingContext2D;
const tau = 2 * Math.PI;

export function glow(c: Pen, x: number, y: number, radius: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color + "c8");
  gradient.addColorStop(1, color + "00");
  c.fillStyle = gradient;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function steam(c: Pen, x: number, y: number, time: number, speed: number, wind = 0) {
  c.save();
  const breeze = 42 * (1 - Math.abs(wind)) + 112 * wind;
  for (let i = 0; i < 11; i++) {
    const t = (time * speed * .48 + i / 11) % 1;
    const size = 6 + Math.round(t * 10);
    const drift = t * (breeze + 12 * Math.sin(i * 1.6 + time));
    c.globalAlpha = (1 - t) * .72;
    c.fillStyle = i % 2 ? "#fde9db" : "#f5f2ff";
    c.beginPath();
    c.arc(x + drift, y - 64 * t, size, 0, tau);
    c.fill();
  }
  c.restore();
}

// The porch follows the eaves in winter.webp. Each length of wire sags between hooks.
export function drawGarland(c: Pen, time: number) {
  c.save();
  const hooks = [[387, 164], [492, 164], [545, 124], [601, 164], [698, 164]];
  const bulbs = ["#ffe48d", "#ff8778", "#d2f8fa"];
  for (let i = 1; i < hooks.length; i++) {
    const [ax, ay] = hooks[i - 1], [bx, by] = hooks[i];
    const sag = ay === by ? 12 : 5;
    c.beginPath();
    c.moveTo(ax, ay);
    c.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag, bx, by);
    c.strokeStyle = "#4b202c";
    c.lineWidth = 2;
    c.stroke();
    const count = Math.round(Math.hypot(bx - ax, by - ay) / 13);
    for (let j = 0; j < count; j++) {
      const t = j / count;
      const x = Math.round(ax + t * (bx - ax));
      const y = Math.round(ay + t * (by - ay) + 2 * sag * t * (1 - t)) + 3;
      const color = bulbs[(i + j) % bulbs.length];
      glow(c, x, y, 11 + Math.sin(time * 2 + x) * 3, color);
      c.fillStyle = color;
      c.fillRect(x - 3, y - 3, 6, 7);
      c.fillStyle = "#fff8df";
      c.fillRect(x - 1, y - 2, 3, 4);
    }
  }
  glow(c, 545, 150, 26, "#ff483a");
  c.fillStyle = "#ffb293";
  c.fillRect(535, 144, 8, 7);
  c.fillRect(547, 144, 8, 7);
  c.fillRect(538, 148, 14, 6);
  c.fillRect(541, 154, 8, 3);
  c.fillRect(543, 157, 4, 2);
  c.restore();
}

export function drawLights(c: Pen, t: number, wind = 0) {
  steam(c, 667, 40, t, .5, wind);
  c.save();
  c.globalCompositeOperation = "screen";
  c.globalAlpha = .21 + .07 * Math.sin(t * 2.4);
  for (const [x, y] of lamps) glow(c, x, y, 68, "#ffac27");
  for (const x of [453, 546, 634]) glow(c, x, 209, 82, "#ffba53");
  for (const [x, y] of [[674, 433], [639, 497], [699, 504], [670, 547], [716, 576], [626, 594]]) {
    c.globalAlpha = .45 + .4 * Math.sin(x + y + t * 2);
    glow(c, x, y, 28, "#ffc850");
  }
  for (const [x, y] of [[1138, 470], [1257, 409], [1301, 502]]) {
    const r = 10 + Math.sin(t * 2.3 + x) * 9;
    c.globalAlpha = r / 20;
    glow(c, x, y, 2 * r, "#ffe666");
    c.fillStyle = "#ffecb6";
    c.fillRect(x - r, y - 1, r * 2, 3);
    c.fillRect(x - 1, y - r, 3, r * 2);
  }
  c.restore();
}

const flakes = Array.from({ length: 570 }, () => ({
  x: (Math.random() * 2 - .5) * world.width, y: Math.random() * world.height,
  size: 1 + Math.random() * 4, phase: Math.random() * tau
}));

export function drawSnow(c: Pen, time: number, margin: number, wind: WinterWind, shore = 0) {
  c.save();
  c.fillStyle = "#fffaff";
  const span = world.width * 2;
  const edge = world.width / 2;
  for (const flake of flakes) {
    const { x, y, phase, size } = flake;
    // Wrap outside the clearing. Nearer flakes cross the screen faster.
    const moved = x + wind.travel * (.6 + .12 * size);
    const left = moved - span * Math.floor((moved + edge) / span);
    if (left < -margin - 28 || left > world.width + margin + 28) continue;
    const drift = Math.cos(time * .73 + phase) * 12 + Math.sin(phase + time * .29) * 15;
    const u = Math.round(left + drift), v = Math.round((y + time * (7 + size * 4)) % world.height);
    const intensity = Math.max(.2, 1 - Math.max(-left, left - world.width, 0) / 850);
    c.globalAlpha = (.65 + .28 * Math.sin(phase + time)) * intensity * (1 - shore * (v < 570 ? .92 : .58));
    c.fillRect(u, v, size, size);
    if (size > 4.5) {
      c.fillRect(u - 2, v + 1, size + 4, 2);
      c.fillRect(u + 1, v - 2, 2, size + 4);
    }
  }
  c.restore();
}

export function drawTarget(c: Pen, point: Point, t: number, blocked = false) {
  c.save();
  c.translate(point.x, point.y);
  c.lineWidth = 4;
  c.strokeStyle = blocked ? "#b32f47" : "#ffe29a";
  c.shadowBlur = 4;
  c.shadowColor = "#211541";
  c.beginPath();
  if (blocked) {
    c.moveTo(-8,-8); c.lineTo(8,8);
    c.moveTo(-8,8); c.lineTo(8,-8);
  } else {
    c.ellipse(0, 0, 20 + 3 * Math.sin(t * 5), 10, 0, 0, tau);
  }
  c.stroke();
  c.restore();
}
