import { drawHeart, type CatSprites } from "../cat";
import { glow } from "../weather";
import { bed, envelope, start } from "../world";
import { boxArt } from "./boxArt";
import { drawNap } from "./drawNap";
import type { GiftScene } from "./useGift";

function smooth(value: number) {
  const p = Math.min(1, Math.max(0, value));
  return p * p * (3 - 2 * p);
}

// Keep the bow, fur and handwriting sharp in close-ups without tripling the
// resolution of the entire map. The snow and tracks stay on the layer above.
export const giftLayer = { x: envelope.x - 60, y: start.y - 250, width: 400, height: 350, scale: 3 };
const lidHeight = [0, 0, 18, 33, 54, 54];
const boxScale = 0.74;

export function giftPainter(c: CanvasRenderingContext2D, sprites: CatSprites) {
  const { x, y, width, height, scale } = giftLayer;
  c.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  const { redBox, lid, tag, paw, mail, ellipse, star } = boxArt(c, sprites.sit);

  function wrapped(step: number, t: number, age: number, move: boolean) {
    const pulse = move ? 0.5 + 0.5 * Math.sin(3 * t) : 0.5;
    const beat = move && step > 0 ? Math.sin(29 * age) * Math.exp(-4 * age) : 0;
    const lift = step >= 2 ? smooth(age / 0.38) : 0;
    c.save();

    c.globalAlpha = 1 - (step === 5 ? smooth(age / 0.7) : 0);
    glow(c, 0, -39, 117 + pulse * 8, "#ffbb51");
    c.globalAlpha = 1;
    c.rotate((step === 1 ? 0.19 : 0.09) * beat);
    const opening = step === 5;
    const jump = opening ? smooth(age / 0.79) : 0;
    const away = opening ? smooth(age / 0.65) : 0;
    c.save();
    c.translate((bed.x - start.x) * away, 0);
    const size = 1 - away * (1 - boxScale);
    c.scale(size, size);
    if (step > 1 && away < 1) {
      const previous = lidHeight[step - 1];
      const raised = previous + (lidHeight[step] - previous) * lift;
      const angle = step >= 4 ? -0.26 : step === 3 ? -0.12 : 0.035;
      c.save();
      c.translate(-9 - raised * 0.08 - 17 * away, -76 - raised + 74 * away);
      c.rotate(angle - 0.61 * away);
      c.globalAlpha = 1 - away;
      lid(lift);
      c.restore();
    }
    ellipse(0, -2, 66, 14, "#291f594d");
    redBox();
    if (step < 2) {
      c.save();
      c.translate(0, -76 - 2 * pulse - (step ? 4 * Math.abs(beat) : 0));
      c.rotate(beat * 0.07);
      lid(0);
      c.restore();
    }
    if (step >= 2 && away < 1) {
      c.save();
      c.globalCompositeOperation = "screen";
      c.globalAlpha = (0.65 + 0.23 * pulse) * (1 - away);
      glow(c, 0, -83, 55, "#ffc23b");
      glow(c, -31, -82, 33, "#ff922a");
      glow(c, 31, -82, 33, "#ff922a");
      c.restore();
    }
    if (step === 4) {
      c.save();
      c.beginPath();
      c.rect(-54, -168, 108, 98);
      c.clip();
      const blink = move && t % 3.8 > 3.64;
      c.drawImage(sprites.sit, blink ? 256 : 0, 0, 256, 256, -57, -78 - 47 * lift, 110, 110);
      c.restore();
    }
    if (step < 5) tag();
    if (step === 3) {
      c.save();
      c.beginPath();
      c.rect(-54, -140, 108, 69);
      c.clip();
      c.translate(-21, -69 - 20 * lift);
      c.rotate(move ? Math.sin(t * 4) * 0.32 : 0);
      paw(0, 0, true);
      c.restore();
    } else if (step === 4) {
      paw(-23, -72, false);
      paw(24, -72, false);
    }
    c.restore();
    c.save();
    c.globalAlpha = 1 - away;
    for (let i = 0; i < 7; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (64 + 10 * (i % 3)),
        y = -22 - ((i * 41) % 115);
      const r = move ? Math.max(0, Math.sin(t * 2.8 + i * 1.66)) : i % 3 === 0 ? 0.9 : 0;
      if (r > 0.05) {
        glow(c, x, y, 15 * r, "#ffce69");
        star(x, y, 8 * r, "#ffefb1");
      }
    }
    c.restore();
    c.restore();

    if (!opening) return;
    if (jump < 1) {
      const arc = 4 * jump * (1 - jump);
      const cell = sprites.walk.naturalWidth / 4;
      c.save();
      c.beginPath();
      c.rect(-60, -234, 120, 164 + 84 * jump);
      c.clip();
      const frame = Math.min(3, Math.floor(jump * 4));
      c.drawImage(sprites.walk, frame * cell, 0, cell, cell, -51, -92 - 43 * (1 - jump) - 57 * arc, 97, 97);
      c.restore();
      for (let i = 0; i < 15; i++) {
        const a = i * 2.47;
        star(
          Math.sin(a) * jump * 92,
          -87 + Math.cos(a) * jump * 65 + 24 * jump,
          5 * Math.sin(jump * Math.PI),
          "#fff6bb"
        );
      }
    } else {
      ellipse(0, 0, 30, 8, "#1b226157");
      c.drawImage(sprites.sit, 256, 0, 256, 256, -48, -87, 95, 95);
      drawHeart(c, move ? age - 0.79 : 0.55);
    }
  }

  function openBox() {
    c.save();
    c.translate(bed.x, bed.y);
    c.scale(boxScale, boxScale);
    ellipse(0, -2, 66, 14, "#291f594d");
    redBox();
    c.restore();
  }

  return (gift: GiftScene, time: number, animation: number) => {
    c.clearRect(x, y, width, height);
    const { phase, taps, since } = gift;
    const move = animation > 0;
    const age = Math.max(0, time - since);
    c.save();
    c.lineJoin = "round";
    if (phase === "wrapped" || phase === "opening") {
      c.save();
      c.translate(start.x, start.y);
      wrapped(phase === "opening" ? 5 : taps, animation, move ? age : 3, move);
      c.restore();
    } else {
      openBox();
      if (phase === "zoomOut") {
        ellipse(start.x, start.y, 30, 8, "#1b226157");
        c.drawImage(sprites.sit, 0, 0, 256, 256, start.x - 48, start.y - 87, 95, 95);
      } else if (phase !== "awake") {
        drawNap(c, sprites, gift, age, animation);
      }
    }
    if (phase !== "wrapped") {
      const reveal = phase === "opening" && move ? smooth((age - 0.42) / 0.54) : 1;
      c.globalAlpha = reveal;
      c.translate(envelope.x, envelope.y + 8 * (1 - reveal));
      c.scale(1.18, 1.18);
      glow(c, 0, -10, 44, "#ffcf65");
      mail();
      star(13, -39, 4 + 2 * Math.cos(animation * 2), "#fff8cb");
    }
    c.restore();
  };
}
