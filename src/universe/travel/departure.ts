import type { Frame, Pen } from "./journey";
import { dot, glow, mix, random, ramp, smooth, star, tau } from "./light";

const rng = random(589);
const dust = Array.from({ length: 86 }, () => ({
  u: rng(),
  v: rng(),
  drift: rng() - 0.5,
  delay: rng() * 0.135,
  r: rng() ** 3 * 1.48 + 0.4
}));

// A foil impression on the ticket. The eight-point compass reappears on the train.
function seal(c: Pen, x: number, y: number, radius: number, t: number, reduced: boolean) {
  const press = reduced ? 1 : 1 + 0.48 * smooth(0.42, 0.26, t) - 0.09 * Math.sin(ramp(0.41, 0.51, t) * Math.PI);
  c.save();
  c.translate(x, y);
  c.rotate(-0.21);
  c.scale((press * radius) / 60, (press * radius) / 60);
  const gold = c.createLinearGradient(-42, -40, 38, 52);
  ["#bf7223", "#fff2b1", "#ffbd4f", "#ffec9a", "#a25a1d"].forEach((ink, i) => gold.addColorStop(i / 4, ink));
  glow(c, 0, 0, 108, "#ffc366", 0.45);
  c.beginPath();
  for (let i = 0; i < 72; i++) {
    const r = i % 2 ? 56 : 60;
    c.lineTo(r * Math.cos((i * tau) / 72), r * Math.sin((i * tau) / 72));
  }
  c.closePath();
  c.fillStyle = gold;
  c.fill();
  dot(c, 0, 0, 51, "#492431");
  c.strokeStyle = gold;
  c.lineWidth = 2;
  for (const r of [35, 48]) {
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.stroke();
  }
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24);
    if (i % 3) dot(c, 0, -41, 1.45, "#ffcd73");
    else star(c, 0, -41, 4, "#fff4c7");
  }
  c.rotate(Math.PI / 4);
  star(c, 0, 0, 24, "#dc8440");
  c.rotate(-Math.PI / 4);
  star(c, 0, 0, 34, "#ffdf84");
  dot(c, 0, 0, 5, "#fffbe2");
  c.restore();
}

export function departure({ c, w, h }: Frame, ticket: DOMRect, elapsed: number, reduced: boolean) {
  const x = ticket.x + ticket.width * 0.608,
    y = ticket.y + ticket.height * 0.37;
  const r = Math.min(ticket.width * 0.108, ticket.height * 0.255);
  c.save();
  c.globalAlpha = smooth(0.22, 0.38, elapsed) * smooth(0.97, 0.68, elapsed);
  if (c.globalAlpha > 0) seal(c, x, y, r, elapsed, reduced);
  if (!reduced) {
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = smooth(0.37, 0.45, elapsed) * smooth(0.72, 0.45, elapsed);
    glow(c, x, y, r * 2.2, "#ffb357");
    star(c, x, y, r * 1.45, "#fff6d2");
    for (const mote of dust) {
      const p = ramp(0.59, 0.59 + 0.54, elapsed - mote.delay);
      if (!p || p === 1) continue;
      const fx = mix(ticket.x + ticket.width * mote.u, w * 0.5 + (mote.u - 0.5) * w * 1.3, p);
      const fy = mix(ticket.y + ticket.height * mote.v, h * 0.43 + mote.drift * h * 0.74, p * p);
      const sx = fx + Math.sin(p * 5 + mote.u * tau) * p * 63;
      const sy = fy - Math.sin(p * Math.PI) * h * (0.08 + mote.v * 0.14);
      c.globalAlpha = smooth(0, 0.19, p) * smooth(1, 0.38, p);
      dot(c, sx, sy, mote.r, mote.u > 0.74 ? "#fff3ca" : "#ffc164");
      if (mote.r > 1.66) {
        glow(c, sx, sy, 11, "#fd8e25", 0.35);
        star(c, sx, sy, 4.2, "#fff5b4");
      }
    }
  }
  c.restore();
}
