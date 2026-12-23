import type { Frame } from "../../../universe/travel/journey";
import { dot, glow, mix, ramp, smooth, tau } from "../../../universe/travel/light";

export type Mystery = "giant" | "void" | "otherTrain";

// One draw per ticket, shared with the passenger notes and Freia's cameos.
export function mysteryFor(roll: number): Mystery | undefined {
  if (roll < 0.28) return;
  if (roll < 0.44) return "giant";
  if (roll < 0.54) return "void";
  if (roll < 0.6) return "otherTrain";
}

export function starlight(mystery: Mystery | undefined, time: number) {
  return mystery === "void" ? 1 - smooth(3.04, 3.59, time) * smooth(4.93, 4.25, time) : 1;
}

// The limb can be seen only where light grazes it. The unlit side covers
// the stars, with no texture or lit outline to give away the full diameter.
function giant({ c, w, h, time: t }: Frame) {
  const amount = smooth(2.42, 3.45, t) * smooth(5.47, 4.26, t);
  if (amount <= 0) return;
  const radius = Math.max(w * 0.69, h * 0.73);
  const x = mix(w * 1.03, w * 0.44, smooth(2.34, 5.6, t));
  const y = h * 0.57 - radius;
  c.save();
  c.globalAlpha *= amount;
  c.translate(x, y);
  c.scale(radius, radius);
  const surface = c.createRadialGradient(0, 0, 0.62, 0, 0, 1.06);
  surface.addColorStop(0, "#080809");
  surface.addColorStop(0.7, "#090a0b");
  surface.addColorStop(0.807, "#0e1014");
  surface.addColorStop(0.852, "#1c2029");
  surface.addColorStop(0.861, "#424753");
  surface.addColorStop(0.864, "#69696a");
  surface.addColorStop(0.866, "#54556563");
  surface.addColorStop(1, "#26293200");
  c.fillStyle = surface;
  c.fillRect(-1.06, -1.06, 2.12, 2.12);
  // Only a thin crescent catches the train's amber light.
  c.beginPath();
  c.arc(0, 0, 1, 0, tau);
  const night = c.createLinearGradient(-0.58, 0.82, 0.54, 0.84);
  night.addColorStop(0, "#07070810");
  night.addColorStop(0.48, "#0808099e");
  night.addColorStop(1, "#0c0d0efb");
  c.fillStyle = night;
  c.fill();
  c.beginPath();
  c.arc(0, 0, 1, 1.78, 2.66);
  const rim = c.createLinearGradient(-0.87, 0, -0.21, 0);
  rim.addColorStop(0, "#94898100");
  rim.addColorStop(0.53, "#edd2a584");
  rim.addColorStop(1, "#95897400");
  c.strokeStyle = rim;
  c.lineWidth = 1.1 / radius;
  c.stroke();
  c.restore();
}

function otherTrain({ c, w, h, time: t }: Frame) {
  const life = smooth(2.82, 3.48, t) * smooth(5.06, 4.47, t);
  if (life <= 0) return;
  const p = ramp(2.8, 5.1, t);
  const size = Math.min(w * 0.00112, h * 0.00155);
  c.save();
  c.translate(w * mix(1.03, -0.24, p), h * (0.245 + 0.074 * p));
  c.rotate(-0.052);
  c.scale(size, size);
  const amber = "#ffc784";
  c.globalAlpha = life * 0.72;
  c.fillStyle = "#08090a";
  c.fillRect(0, -4, 23, 9);
  c.fillRect(13, -8, 10, 13);
  c.fillRect(3, -9, 4, 5);
  c.fillStyle = "#af804a";
  c.fillRect(16, -5, 3, 4);
  glow(c, 0, 0, 24, "#ffce8a", 0.59);
  dot(c, 0, 0, 2.04, "#ffe9c8");
  for (let car = 0; car < 5; car++) {
    const x = 25 + car * 36;
    c.fillStyle = "#090a0d";
    c.fillRect(x, -8, 34, 13);
    c.fillStyle = "#92847877";
    c.fillRect(x, -8, 34, 0.7);
    for (let i = 0; i < 5; i++) {
      if ((i + car * 2) % 7 === 0) continue;
      const u = x + 3 + i * 6;
      glow(c, u + 1.6, -2, 7, amber, 0.22);
      c.fillStyle = i === car ? "#955d35" : "#f2c898";
      c.fillRect(u, -4, 3.2, 4.6);
    }
  }
  glow(c, 205, 1, 8, "#ea3617", 0.7);
  dot(c, 205, 1, 1.25, "#e84b31");
  c.restore();
}

export function mysteryInSky(frame: Frame, mystery?: Mystery) {
  if (mystery === "giant") giant(frame);
  if (mystery === "otherTrain") otherTrain(frame);
}
