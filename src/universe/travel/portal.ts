import { nightSky } from "./nightSky";
import { chimes } from "./sound";
import type { Frame, Journey } from "./journey";
import { dot, glow, smooth, star, tau } from "./light";

export function portalJourney(path: string): Journey {
  return { path, duration: 2.9, sound: chimes, paint: portal };
}

function portal(frame: Frame) {
  const { c, w, h, time: t } = frame;
  const open = smooth(1.05, 1.79, t);
  const dive = smooth(1.94, 2.87, t);
  const radius = (Math.min(w, h) * (0.035 + 0.24 * open)) / (1 - 0.97 * dive);
  const x = w / 2,
    y = h * 0.485;
  if (t > 2.32) c.globalAlpha *= smooth(2.85, 2.39, t);
  nightSky(frame, { x, y }, Math.max(0, t - 1.05), smooth(1.25, 2.4, t));
  if (t < 1.05) return;
  c.save();
  c.globalAlpha *= open;
  c.translate(x, y);
  c.scale(radius / 200, radius / 200);
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, 470, "#733abc", 0.49);
  for (let i = 0; i < 7; i++) {
    c.rotate((i % 2 ? 1 : -1) * t * 0.36 + 0.4);
    c.lineWidth = i === 1 ? 4 : 1;
    c.strokeStyle = i % 2 ? "#ffa236" : "#ffdc978c";
    c.beginPath();
    c.arc(0, 0, 144 + i * 12, 0, tau);
    c.stroke();
    for (let j = 0; j < 48; j++) {
      c.rotate(tau / 48);
      if (i === 2 && j % 4 === 0) {
        glow(c, 0, 168, 27, "#ff9743", 0.78);
        star(c, 0, 168, 12, "#fff7b9");
      }
      c.fillStyle = "#f3a753";
      if (i === 5) c.fillRect(-1.5, 191, 3, j % 3 ? 6 : 16);
      const r = 177 + 65 * Math.sin(j * 23.5 + i * 4 + t * 2) + 120 * Math.sin((j * tau) / 48);
      dot(c, 0, r, 1.4, "#fdad6a");
    }
  }
  c.rotate(-t * 0.8);
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8);
    c.beginPath();
    c.ellipse(0, 0, 146, 52, 0, 0, tau);
    c.strokeStyle = "#ffb05590";
    c.stroke();
  }
  glow(c, 0, 0, 126, "#ff8957", 0.9);
  star(c, 0, 0, 62, "#ffe19a");
  c.restore();
}
