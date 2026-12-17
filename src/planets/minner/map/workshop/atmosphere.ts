import { glow } from "../weather";
import type { Furnishing } from "./floor";

type Pen = CanvasRenderingContext2D;
export type Reaction = { item: Furnishing; start: number };

// Intersect the upright openings with the four rows of glass. The side
// rails slope down toward the viewer on both wings of the bay window.
function panes() {
  const columns = new Path2D();
  for (const [left, right, top, bottom] of [
    [444, 469, 60, 221], [475, 503, 32, 207], [510, 536, 32, 196], [552, 584, 39, 199],
    [599, 738, 42, 129], [599, 709, 129, 154], [599, 661, 154, 192],
    [745, 801, 30, 128], [809, 948, 42, 178], [809, 861, 178, 198],
    [970, 1010, 41, 196], [1030, 1073, 32, 196], [1081, 1127, 32, 211],
    [1136, 1183, 40, 220], [1192, 1238, 68, 232]
  ]) columns.rect(left, top, right - left, bottom - top);

  const rows = new Path2D(
    "M441 27H1240V100L1020 56H544L441 80Z " +
    "M441 88L544 63H1020L1240 108V153L1020 109H544L441 135Z " +
    "M441 143L544 117H1020L1240 161V202L1020 155H544L441 184Z " +
    "M441 192L544 163H1020L1240 211V248L1020 199H544L441 232Z"
  );
  return { columns, rows };
}

const tau = Math.PI * 2;

function respond(c: Pen, { item, start }: Reaction, time: number) {
  const [x, y, w, h] = item.rect;
  const phase = time ? (time - start) / 1.6 : .5;
  c.globalAlpha = .7 * Math.sin(phase * Math.PI);
  if (item.id === "telescope") {
    glow(c, 759, 154, 39, "#80eaff");
    for (const star of [837, 877]) glow(c, star, 87, 64, "#bdfbff");
  } else if (item.id === "globe") {
    glow(c, 1097, 317, 70, "#8adfff");
  } else {
    // A reflection runs across the photograph or the journal page.
    c.save();
    c.beginPath();
    c.rect(x + 15, y + 15, w - 30, h - 30);
    c.clip();
    glow(c, x + w * phase, y + h / 2, 54, "#ffdea4");
    c.restore();
  }
}

export function roomLights() {
  const glass = panes();
  return (c: Pen, time: number, reaction?: Reaction) => {
    c.save();
    c.globalCompositeOperation = "screen";
    if (reaction) respond(c, reaction, time);
    if (time) {
      c.save();
      c.clip(glass.columns);
      c.clip(glass.rows);
      c.globalAlpha = .24;
      glow(c, 742 + Math.sin(time * .33) * 167, 76, 155, "#37ebc8");
      glow(c, 837, 87, 22 + 12 * Math.sin(time * 1.9), "#c2f5ff");
      glow(c, 877, 87, 20 + 9 * Math.cos(time * 2.3), "#c2f5ff");
      c.fillStyle = "#e5f6ff";
      for (let i = 0; i < 88; i++) {
        const size = 2 + i % 3;
        const x = 444 + i * 307 % 794 + 11 * Math.sin(i + time * .6);
        const y = 37 + (i * 73 + time * (7 + size * 4)) % 196;
        c.globalAlpha = .16 * size;
        c.fillRect(Math.round(x), Math.round(y), size, size);
      }
      c.restore();

      c.globalAlpha = .18 + .045 * Math.sin(4 * time) + .03 * Math.cos(9 * time);
      for (const [x, y] of [[177, 117], [1255, 425]]) glow(c, x, y, 74, "#ffa534");
      c.beginPath();
      c.arc(1098, 314, 43, 0, tau);
      c.clip();
      c.fillStyle = "#fff";
      c.globalAlpha = .7;
      const swirl = reaction?.item.id === "globe" ? Math.sin((time - reaction.start) * Math.PI / 1.6) : 0;
      for (let i = 0; i < 24; i++) {
        const x = 1056 + (i * 31) % 84 + Math.sin(time + i) * 4 + swirl * 17 * Math.cos(time * 6 + i);
        c.fillRect(Math.round(x), Math.round(272 + (i * 47 + time * 13) % 84 - swirl * 16), 3, 3);
      }
    }
    c.restore();
  };
}
