import { random } from "../../../../universe/travel/light";

// Coordinates are relative to the centre of the seat, at Freia's paws.
export function drawBench(c: CanvasRenderingContext2D, x: number, y: number) {
  c.save();
  c.translate(Math.round(x), y);
  const next = random(170);
  const ink = "#110f24";
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };

  // A low shadow and four legs bedded in snow.
  for (let i = -9; i <= 9; i++) {
    const radius = Math.round(63 * Math.sqrt(1 - (i / 10) ** 2));
    box(-radius + i, 31 + i, 2 * radius, 1, "#02072286");
  }
  box(-41, 19, 82, 6, ink);
  box(-41, 20, 82, 1, "#91604f");
  box(-41, 21, 82, 3, "#512d34");
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    box(33, 10, 7, 17, ink);
    box(34, 11, 4, 14, "#482638");
    for (let i = 0; i < 12; i++) {
      box(21 + i, 12 + i, 7, 1, ink);
      box(23 + i, 12 + i, 4, 1, "#64343a");
    }
    for (let i = 0; i < 22; i++) {
      const u = 36 + Math.floor(i / 5);
      box(u, i + 11, 9, 1, ink);
      box(u + 1, i + 11, 5, 1, i < 6 ? "#452135" : "#824337");
      box(u + 5, i + 11, 1, 1, "#b5704c");
      box(u + 6, i + 11, 2, 1, "#4d2931");
    }
    box(37, 32, 16, 2, "#253560");
    box(42, 31, 9, 2, "#435787");
    box(45, 30, 4, 1, "#7588ba");
    c.restore();
  }

  // Three planks, with little differences in grain and light on the bevels.
  box(-53, 6, 107, 8, ink);
  box(-52, 8, 105, 4, "#7b3932");
  box(-52, 8, 105, 1, "#b35d3d");
  for (let row = 0; row < 3; row++) {
    const half = 49 + 2 * row;
    const top = row * 5 - 8;
    box(-half, top, half * 2 + 1, 5, ink);
    box(1 - half, top + 1, half * 2 - 1, 3, row === 1 ? "#ae6244" : "#995139");
    box(1 - half, top + 1, half * 2 - 1, 1, "#e39a63");
    for (let i = 0; i < 13; i++) {
      const u = Math.floor(next() * 86) - 46;
      box(u, top + 2 + Math.floor(next() * 2), 2 + Math.floor(next() * 8), 1,
        next() < .6 ? "#74353b" : "#c87b50");
    }
    for (const side of [-1, 1]) {
      const u = (36 + row) * side;
      box(u, top + 2, 2, 2, "#462234");
      box(u, top + 2, 1, 1, "#c6a489");
    }
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    box(41, 9, 2, 2, ink);
    box(41, 9, 1, 1, "#daab86");
    // Wind has swept the centre of the seat bare.
    box(42, -8, 8, 6, "#718bc3");
    box(40, -8, 9, 4, "#becff2");
    box(36, -9, 11, 3, "#d9e9ff");
    box(29, -8, 8, 1, "#adcbf9");
    box(46, -5, 5, 4, "#95ade2");
    box(48, -2, 4, 5, "#6b80b9");
    box(45, 4, 8, 2, "#afc8f5");
    box(49, 6, 4, 2, "#6278aa");
    c.restore();
  }
  c.restore();
}
