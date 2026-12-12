import type { Walk } from "./walk";

// Small pixel layers share a palette, so the head, paws, tail and scarf can move independently.
const colors: Record<string, string> = {
  "#": "#090a21", n: "#191c38", b: "#272c50", h: "#424b74", l: "#7b86af",
  p: "#d27885", r: "#a41631", R: "#ee332c", o: "#ff7953", w: "#fff0c2", y: "#fcad49"
};
const head = [
  ".##..........##.",
  ".#h#........#l#.",
  ".#bh##....##hb#.",
  ".#bph######hpb#.",
  ".#bhhllllhhbbb#.",
  ".#bhhbbbbbbbbb#.",
  "#bhbbbbbbbbbbbn#",
  "#bbbbbbbbbbbbbn#",
  "#nbbbbbbbbbbbnn#",
  "#nbbbbbbbbbbbnn#",
  ".#nnbbbbbbbnnn#.",
  "..##nnnnnnnn##..",
  "....########...."
];
const profile = [
  "....##.....##..",
  "....#h#...#h#..",
  "....#bh###bp#..",
  "....#bbhhhpb#..",
  "...#bhhhbbbb#..",
  "..#bhbbbbbbbb#.",
  ".#bhbbbbbbbbb#.",
  ".#bbbbbbbbbnb#.",
  ".#bbbbbbbnnnbp#",
  ".#nbbbbbnnnnn#.",
  "..#nnnnnnnn##..",
  "...########...."
];
const body = [
  "...######...",
  "..#bbbbbn#..",
  ".#bhbbbbnn#.",
  ".#bhbbbbnn#.",
  "#nbbbbbbbnn#",
  "#nbbbbbbbnn#",
  "#nbbbbbbbnn#",
  "#nnnbbbbnnn#",
  ".#nnnnnnnn#.",
  "..########.."
];

type Pen = CanvasRenderingContext2D;
function sprite(c: Pen, rows: string[], x: number, y: number) {
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      if (row[j] === ".") continue;
      c.fillStyle = colors[row[j]];
      c.fillRect(x + j, y + i, 1, 1);
    }
  });
}

function footprints(c: Pen, cat: Walk, time: number) {
  for (const print of cat.prints) {
    c.save();
    c.translate(print.x, print.y);
    c.rotate(print.angle);
    c.globalAlpha = Math.min(0.64, (6 + print.time - time) / 5);
    c.fillStyle = "#25417e";
    c.fillRect(-5, -4, 6, 8);
    c.fillRect(2, -6, 3, 3);
    c.fillRect(4, -1.5, 3, 3);
    c.fillRect(2, 3, 3, 3);
    c.restore();
  }
}

export function drawCat(c: Pen, cat: Walk, time: number, animation: number) {
  footprints(c, cat, time);
  const { facing, moving, steps, position } = cat;
  const side = facing === "east" || facing === "west";
  const phase = moving ? steps / 9 : 0;
  const stride = Math.round(Math.sin(phase) * 2);
  const bounce = moving ? Math.round(Math.abs(Math.sin(phase))) : Math.round(Math.sin(animation * 2) * .54);
  const blink = animation % 4.8 > 4.65;
  c.save();
  c.translate(Math.round(position.x), Math.round(position.y));
  c.fillStyle = "#1b22614d";
  c.beginPath();
  c.ellipse(1, 0, side ? 35 : 24, 8, 0, 0, Math.PI * 2);
  c.fill();
  c.scale(facing === "west" ? -3 : 3, 3);
  const tail = () => {
    const sway = Math.sin(animation * 2.7 + phase * .2);
    for (const edge of [true, false]) {
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = side ? -6 - 10 * Math.sin(t * 1.67) : 2 + 10 * Math.sin(t * 1.78);
        const y = -5 - 11 * t * t;
        c.fillStyle = edge ? colors["#"] : (i > 14 ? colors.h : colors.b);
        const size = edge ? 5 : 3;
        c.fillRect(Math.round(x + sway * t * 2) - (size >> 1), Math.round(y + sway * t), size, size);
      }
    }
  };
  if (facing !== "north") tail();
  for (const foot of [-1, 1]) {
    const up = Math.max(0, foot * stride);
    const x = side ? foot * 5 + foot * stride : foot * 3;
    sprite(c, ["#nn#", "#nb#", "#bb#", ".##."], x - 2, -4 - up);
    if (side) sprite(c, ["#nn#", "#nn#", ".##."], foot * 5 - foot * stride - 3, -4);
  }
  c.translate(0, -bounce);
  if (side) {
    sprite(c, body, -10, -12);
    sprite(c, body, -1, -12);
  } else sprite(c, body, -6, -12);
  if (facing === "north") tail();
  const flutter = Math.round(Math.sin(animation * 4 + phase * .6));
  const neck = side ? 4 : 0;
  sprite(c, ["rr..rrrrrr#", ".RRRRRRRr#.", "rrrRRrr#...", "...rr#....."], neck - 15, -13 + flutter);
  sprite(c, [".#rrrrrrrr#.", "#RooooRRRRr#", "#rRRRRRRRrr#", ".#rrrrrrrr#."], neck - 6, -14);
  if (side) {
    sprite(c, profile, -2, -24);
    sprite(c, blink ? ["###"] : ["#w#", "#y#", ".#."], 7, -18);
  } else {
    sprite(c, head, -8, -26);
    for (const sign of [-1, 1]) {
      c.fillStyle = colors["#"];
      c.fillRect(sign * 8, -18, sign * 2, 1);
      c.fillRect(sign * 8, -16, sign * 2, 1);
      if (facing === "south") {
        sprite(c, blink ? ["###"] : ["#w#", "#y#", ".#."], sign * 4 - 1, -20);
        sprite(c, ["pp"], -1, -17);
      }
    }
  }
  c.restore();
}
