import { spritePainter } from "../sprite";

// One pixel is two world units. The box, lid and moving pieces use the same dyes.
const palette = {
  "#": "#29152c", k: "#51152c", a: "#791631", b: "#a81b36", c: "#d62d3c",
  d: "#f64c44", e: "#ff8057", f: "#ffb079", R: "#be2037", D: "#e6393d",
  o: "#662337", t: "#943a23", g: "#c76723", y: "#ee9e31", G: "#ffd358",
  L: "#ffec91", w: "#fffbd5", p: "#ffe6aa", v: "#e7a967"
};
const stamp = spritePainter(palette);
type Pattern = string[];

// Paint each piece once at its native resolution. In the animation we can
// move the lid and both ribbon loops independently without redrawing pixels.
function tile(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  draw(sheet.getContext("2d")!);
  return sheet;
}

function sprite(pattern: Pattern) {
  return tile(pattern[0].length, pattern.length, c => stamp(c, pattern, 0, 0));
}

const star = [
  "......y......",
  "......G......",
  "..g..GLG..g..",
  "...GyGLGyG...",
  "....GLwLG....",
  "..GGLwGwLGG..",
  "yGLLwGyGwLLGy",
  "..GGLwGwLGG..",
  "....GLwLG....",
  "...GyGLGyG...",
  "..g..GLG..g..",
  "......G......",
  "......y......"
];
const starShadow = star.map(row => row.replace(/[^.]/g, "b"));
const glint = [".G.", "GwG", ".G."];
const clasp = [
  "...oooo...",
  "..oGLLGo..",
  ".oLwGGyGo.",
  "oLGaaaaGyo",
  "oGaeedcayo",
  "oGadcbbaGo",
  "oyoabbaoyo",
  ".ogoaaoyo.",
  "..ogyygo..",
  "...oooo..."
];

function box(c: CanvasRenderingContext2D) {
  // The opening is ten pixels deep. Freia peeks over the front lip at y = -70.
  const fill = (x: number, y: number, width: number, height: number, color: keyof typeof palette) => {
    c.fillStyle = palette[color];
    c.fillRect(x, y, width, height);
  };
  // Rolled gold rim and a quilted lining with little tufts.
  for (let i = 0; i < 10; i++) {
    const x = 5 - Math.floor(i / 2);
    fill(x, i, 60 - 2 * x, 1, "#");
    if (!i) continue;
    fill(x + 1, i, 58 - 2 * x, 1, "y");
    fill(x + 1, i, 2, 1, "L");
    if (i === 1) continue;
    fill(x + 3, i, 54 - 2 * x, 1, "k");
    if (i < 4) continue;
    fill(x + 5, i, 50 - 2 * x, 1, i < 6 ? "a" : "b");
    if (i < 5) continue;
    const d = Math.abs(7 - i) * 2;
    for (let j = 9; j <= 49; j += 8) {
      if (j - d >= x + 5) fill(j - d, i, 2, 1, "a");
      if (j + d <= 53 - x) fill(j + d, i, 2, 1, "a");
      if (i === 7) fill(j, i, 1, 1, "d");
    }
  }

  // Folded paper, lit along the upper left edges.
  fill(0, 10, 60, 33, "#");
  fill(1, 43, 58, 1, "#");
  fill(3, 44, 54, 1, "#");
  fill(1, 11, 58, 31, "a");
  fill(2, 13, 55, 28, "b");
  fill(3, 14, 53, 25, "R");
  for (let y = 14; y < 39; y++) {
    const step = Math.floor((y - 14) / 2);
    fill(3, y, 52 - step, 1, "c");
    fill(3, y, 39 - step * 2, 1, "D");
    if (step < 9) fill(3, y, 18 - step * 2, 1, "d");
  }
  fill(1, 12, 2, 28, "d");
  fill(1, 13, 1, 22, "e");
  fill(56, 13, 1, 26, "c");
  fill(58, 13, 1, 28, "k");
  fill(1, 10, 58, 1, "L");
  fill(2, 11, 56, 1, "y");
  fill(2, 12, 56, 2, "a");
  fill(2, 13, 51, 1, "b");
  fill(2, 42, 56, 1, "k");
  fill(2, 14, 1, 5, "f");
  fill(54, 16, 1, 23, "b");
  fill(37, 16, 1, 23, "b");
  fill(22, 16, 2, 23, "b");

  // Gold foil corners and a pair of embroidered winter stars.
  for (const x of [4, 35]) {
    fill(x, 15, 21, 1, "G");
    fill(x, 16, 21, 1, "b");
    fill(x, 16, 1, 23, "y");
    fill(x + 20, 16, 1, 23, "y");
    fill(x, 39, 21, 1, "y");
    fill(x, 40, 21, 1, "a");
    for (const edge of [x, x + 18]) {
      stamp(c, ["LGG", "GyG", "GGg"], edge, 15);
      stamp(c, ["yGy", "GyG", "gyg"], edge, 37);
    }
    stamp(c, starShadow, x + 4, 22);
    stamp(c, star, x + 4, 21);
    stamp(c, glint, x + 4, 18);
    stamp(c, glint, x + 14, 34);
    fill(x + 16, 19, 1, 1, "L");
    fill(x + 4, 35, 1, 1, "G");
  }
  // Satin band and a small ruby clasp.
  for (let y = 11; y < 44; y++) {
    const band = y < 14 || y > 40 ? "ttgyGGyygttk" : "ogGLwLGyGygk";
    stamp(c, [band], 24, y);
  }
  stamp(c, ["ogGLwLLGGygk", "oyLLwwLLGGyk", "oGwwLLGGGygk"], 24, 16);
  stamp(c, ["otgyGGyyggtk", "ogyGLGGyyggk"], 24, 32);
  stamp(c, clasp, 25, 23);
}

function lid(c: CanvasRenderingContext2D) {
  for (let i = 0; i < 10; i++) {
    const x = 5 - Math.floor(i / 2);
    c.fillStyle = palette["#"];
    c.fillRect(x, i, 64 - 2 * x, 1);
    if (!i) continue;
    c.fillStyle = i === 1 ? palette.e : palette.c;
    c.fillRect(x + 1, i, 62 - 2 * x, 1);
    c.fillStyle = i === 6 ? palette.y : palette.L;
    if (i >= 4 && i <= 6) c.fillRect(x + 1, i, 62 - 2 * x, 1);
    stamp(c, ["gGLLGGGGyg"], 27, i);
  }
  // Stretch the fabric between the two bevelled edges of the lid.
  const edge = [
    ["#ff", "f", "ee#"], ["#fe", "d", "dc#"], ["#ed", "D", "ba#"],
    ["#ed", "c", "ba#"], ["#ed", "c", "ba#"], ["#dc", "R", "aa#"],
    ["#cb", "b", "aa#"], ["#GL", "G", "yg#"], ["#gy", "y", "gt#"],
    [".#a", "a", "k#."], ["..#", "#", "#.."]
  ];
  stamp(c, edge.map(([left, paper, right]) => left + paper.repeat(58) + right), 0, 10);
  for (let i = 10; i < 20; i++) stamp(c, [i === 19 ? "tgyyyyyyyggt" : "ogGLwLGyGygk"], 26, i);
  stamp(c, ["GLLLwwLLGG"], 6, 17);
  for (const x of [4, 57]) stamp(c, glint, x, 12);
}

export function giftSprites() {
  return {
    box: tile(60, 45, box),
    lid: tile(64, 21, lid),
    loop: sprite([
      ".........oooooo.....",
      ".......ooGLLLwGo....",
      "......oGLLwwLLGGo...",
      ".....oGLwwLGGGyGGo..",
      "....oGLwLGGyyyyyGGo.",
      "...oGLLGGyggtttgyGo.",
      "...oGLGygttoooootyGo",
      "..oGLGygtooottggtyGo",
      "..oLGygtootggyygyGGo",
      ".oGGygtotgyyygGyGGo.",
      ".oGygtggyyGGLLGGyo..",
      "oGyygyyGGLLGGyygo...",
      "oyyyGGGGGyyggggo....",
      "oggggggggtttooo.....",
      ".ooooooooooo........"
    ]),
    tail: sprite([
      "..oooooo...............",
      ".oGGLLLGooo............",
      "oLGyyGGGLLGoo..........",
      "oGyttgyyyGLLGoo........",
      ".ottggggyyyGLLGoo......",
      "..ooyGGGGyyygGLLGoo....",
      "....ooyGGGGyyggGLLGoo..",
      "......ooGLLGGyggyyyygoo",
      "........ooGLLGGygoooooo",
      "..........ooGLLGgo.....",
      "............ooGLyo.....",
      "..............ooyo.....",
      "................oo....."
    ]),
    knot: sprite([
      "...ooooo...", "..oLLGLGo..", ".oLwwLLGyo.", ".oLwLGGgyo.",
      ".oLGGGyGgo.", ".oGGyyGgyo.", ".oyyGGygo..", "..oggggo...", "...oooo...."
    ]),
    tag: sprite([
      "....oooooooooooooooooooooooooooooooooooo.",
      "...oGwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo",
      "..oLwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwpo",
      ".oGwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwpo",
      "oLwwwwwwwooooowowwowwwwwowwwwwwwwwowwwwpo",
      "oLwgywwwwwwowwwwwwowwwwowowwwwwwwwwwwwwpo",
      "oLgtogwwwwwowwoowwowwwowwwowwoooowowwwwpo",
      "oLwggwwwwwwowwwowwowwwooooowwowwowowwwwpo",
      "oLwwwwwwwwwowwwowwowwwowwwowwowwowowwwwpo",
      ".oGwwwwwwwwowwooowoowwowwwowwowwowoowwwpo",
      "..oLwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwpo",
      "...oGppppppppppppppppppppppppppppppppppvo",
      "....oggggggggggggggggggggggggggggggggggo.",
      ".....oooooooooooooooooooooooooooooooooo.."
    ]),
    letter: sprite([
      ".######################.",
      "#GwwwwwwwwwwwwwwwwwwwwG#",
      "#pvgwwwwwwwwwwwwwwwwgvp#",
      "#pppvgwwwwwwwwwwwwgvppp#",
      "#pppppvgwwwwwwwwgvppppp#",
      "#pppppppvgkkkkgvppppppp#",
      "#ppppppppkdeedkpppppppp#",
      "#ppppppppkdGGckpppppppp#",
      "#ppppppvvkcGGbkvvpppppp#",
      "#ppppvvppkbbbakppvvpppp#",
      "#ppvvpppppkkkkpppppvvpp#",
      "#vvppppppppppppppppppvv#",
      "#GppppppppppppppppppppG#",
      "#gyyyyyyyyyyyyyyyyyyyyg#",
      ".######################."
    ]),
    sparkle: sprite(["....G....", "....L....", "...GLG...", "..GLwLG..", "GLwwwwwLG",
      "..GLwLG..", "...GLG...", "....L....", "....G...."])
  };
}
