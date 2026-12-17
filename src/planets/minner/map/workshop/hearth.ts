import { glow } from "../weather";

type Pen = CanvasRenderingContext2D;

// A spark flies from the lifted toe to the logs behind the stove's arched door.
export function fire(c: Pen, time: number, age: number) {
  if (age < -.6) return;
  c.save();
  c.globalCompositeOperation = "screen";
  if (age < .25) {
    for (let i = 0; i < 8; i++) {
      const t = (age + .6 - i * .032) / .6;
      if (t < 0 || t > 1) continue;
      const x = Math.round(190 - 94 * t + Math.sin(t * 9) * 6);
      const y = Math.round(527 - 62 * t - Math.sin(t * Math.PI) * 21);
      glow(c, x, y, 18 - i, "#ff922a");
      c.fillStyle = "#ffe494";
      c.fillRect(x - 1, y - 1, 3, 3);
      if (!i) {
        c.fillRect(x - 6, y, 13, 2);
        c.fillRect(x, y - 6, 2, 13);
      }
    }
  }
  if (age >= 0) {
    const strength = Math.min(1, age * 1.7);
    const flicker = .86 + .08 * Math.sin(time * 5) + .05 * Math.sin(time * 13);
    c.globalAlpha = strength * flicker;
    glow(c, 96, 465, 104, "#fa6014");
    c.save();
    c.translate(150, 555);
    c.scale(1, .5);
    glow(c, 0, 0, 168, "#fa7315");
    c.restore();
    c.clip(new Path2D("M69 485V454Q78 430 96 427Q118 424 121 445V473Z"));
    glow(c, 94, 468, 47, "#ff8313");
    // Rising tongues are quantised to two-pixel rows like the surrounding stove.
    for (let i = 0; i < 5; i++) {
      const base = 84 + i * 6;
      const height = strength * (24 + (i % 2) * 10 + Math.sin(i * 4 + time * 7) * 6);
      for (let j = 0; j < height; j += 2) {
        const t = j / height;
        const x = Math.round(base + t * Math.sin(i + j * .16 - time * 5) * 5);
        const y = 476 - 2 * i - j;
        const w = Math.ceil((1 - t) * 7);
        c.fillStyle = t > .7 ? "#fb4311" : "#fe9317";
        c.fillRect(x - w, y, 2 * w, 2);
        if (w > 3) {
          c.fillStyle = "#ffef83";
          c.fillRect(x - w + 3, y, 2 * w - 6, 2);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const t = (time * .7 + i * .21) % 1;
      c.fillStyle = "#ffd666";
      c.fillRect(78 + (i * 19 % 36), Math.floor(467 - 42 * t), 2, 2);
    }
  }
  c.restore();
}
