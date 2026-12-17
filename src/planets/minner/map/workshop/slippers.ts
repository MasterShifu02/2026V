import { spritePainter } from "../sprite";

const paint = spritePainter({
  "#": "#100c23", s: "#0a1038", d: "#121853", b: "#1c2672", B: "#303f9b",
  h: "#5366c8", H: "#798be6", p: "#b0bdff", g: "#b76a21", G: "#ffc24b"
});

// One broad strap with the footbed visible at both ends.
function slipper() {
  const tile = document.createElement("canvas");
  tile.width = 22;
  tile.height = 32;
  paint(tile.getContext("2d")!, [
    ".........#######......",
    ".......##HHHHHhh##....",
    "......#HpHHhhhhBBb#...",
    ".....#HHhhBBBBBBhbd#..",
    ".....#HhhBBBBBBBhbd#..",
    "....#HHhhBBBBBBBhbd#..",
    "....#HhhBBBBBBBBhbd#..",
    "....#HhhBBBBBBBBhbd#..",
    "...#HHhhBBBBBBbbhbd#..",
    "...#Hhbbbdddddddbbd#..",
    "..#Hhbdssssssssddbd#..",
    "..#Hbss#########dsd#..",
    "..#ss##HHhhhhhBB##s#..",
    ".#s##HhhBBBBBBBbbd##..",
    ".##HhhBBBbbbbbbbdds#..",
    ".#hhBBBbbbbbbbbbbds#..",
    ".#hBBBbbbbbbbbbbbds#..",
    "#hBBBbbbbbbbbbbbdds#..",
    "#hBBbbbbbbbbbbbbdds#..",
    "#BBbbGGGGGGGGGgbdds#..",
    "#BbGGbhhhBBBBbbggds#..",
    "#bGbhbdddsssssdbbg#...",
    "#gbds##########dsd#...",
    "#ds##ssdddddddss##....",
    "#s#dbbbbbbbbbbbbs#....",
    "#hbhhBBBBBBBBBBbd#....",
    "#HhhhhhhhhhhhhhBb#....",
    "#hHHhhhhhhhhhhHBd#....",
    "#bhHppHHHHHHHHhBd#....",
    ".#bbhhhBBBBBBBbd#.....",
    "..##bdddddddds##......",
    "....##########........"
  ], 0, 0);
  return tile;
}

// A tiny step, then the other slipper catches up. Leave them slightly
// displaced until the next shuffle so there's no visible loop or snap back.
export function slippers(random = Math.random) {
  const tile = slipper();
  let wait = 12 + random() * 168;
  let shifted = false;
  return (c: CanvasRenderingContext2D, dt: number) => {
    wait -= dt;
    if (wait < -1) {
      shifted = !shifted;
      wait = 120 + random() * 150;
    }
    c.save();
    c.imageSmoothingEnabled = false;
    for (let i = 0; i < 2; i++) {
      const first = shifted ? 1 : 0;
      const t = Math.max(0, Math.min(1, (-wait - (i === first ? 0 : .48)) / .36));
      const lift = Math.sin(Math.PI * t);
      const step = shifted ? 1 - t : t;
      const x = Math.round(495 + 47 * i - step * (7 - i * 3));
      const y = Math.round(836 - 5 * i + step * (6 - i * 2));
      c.save();
      c.translate(x, y);
      c.fillStyle = "#300f24a8";
      c.beginPath();
      c.ellipse(1, 23, 23, 8, -.12, 0, 2 * Math.PI);
      c.fill();
      c.translate(0, -Math.round(5 * lift));
      c.rotate((i ? -.14 : .08) + .13 * lift);
      c.drawImage(tile, -22, -32, 44, 64);
      c.restore();
    }
    c.restore();
  };
}
