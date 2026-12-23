import { spritePainter } from "../sprite";

// Relative to the bench, in pixels of the lakeside background.
export const bag = { x: -49, y: 14 };
const paint = spritePainter({
  "#": "#1a142b", b: "#65354a", s: "#985943", t: "#c7814d", a: "#e7aa68",
  h: "#ffda93", w: "#e4f6ff", i: "#91b8e9", c: "#435c95",
  d: "#122535", g: "#308356", l: "#93ce59", o: "#f67b20", y: "#ffbf3c", r: "#b53d24"
});
const sack = [
  "..####.............###..",
  ".#ahaa#####..######iaa#.",
  ".#taahttaaahhawwwwiiat#.",
  "..#staaaaaattaaiiatsb#..",
  "...#bssstttstttttssb#...",
  "...#hhhaahhhhahhhhha#...",
  "..#btssbbaahhbbsssttb#..",
  ".#stta#ha#ab#aah#atssb#.",
  ".#taaa#bb#hh#bbb#tatsb#.",
  "#staaaatthtahataattatsb#",
  "#taaahathataahataatatsb#",
  "#taaaatahataahataatttsb#",
  "#taaaaattaatataaaatstsb#",
  "#staataaaataaaatattssbb#",
  "#bttatattattattattssbsb#",
  "#bssstttttttttttsssbbsb#",
  ".#bbbssstsssstsssbbbbb#.",
  "..#cibbbsbbbbbbbbbcic#..",
  ".ciwwic#########ciwwiic.",
  "cciiiiccc....ccciiiiiccc"
];
const root = [
  "...dd....",
  ".ddld.dd.",
  "dlglddgd.",
  ".dggdld..",
  "..dggd...",
  ".#yyyo#..",
  "#yyoorr#.",
  "#yyooor#.",
  ".#yoor#..",
  ".#yoor#..",
  "..#or#...",
  "..#or#...",
  "...##...."
];

export function drawBag(c: CanvasRenderingContext2D, time: number, taken: boolean) {
  c.save();
  c.translate(bag.x, bag.y);
  c.fillStyle = "#040924aa";
  c.fillRect(-13, 16, 28, 3);
  // The rope loops over the edge of the left plank.
  paint(c, ["..####", ".#haat#", ".#a##a#", "#t#.#t#", "#a#.#t#", "#t#.#s#", "#a#.#s#", "#t#.#s#", "#s#.#b#"], -2, -16);
  c.fillStyle = "#442238";
  c.fillRect(-9, -2, 18, 10);
  for (const [x, y, angle] of [[-6, -5, -.47], [5, -6, .46], [0, -8, -.06]]) {
    c.save();
    c.translate(x, y + (taken && !x ? 4 : 0));
    c.rotate(angle + .06 * Math.sin(time * 2 + x));
    paint(c, root, -4, -4);
    c.restore();
  }
  paint(c, sack, -12, -1);
  c.restore();
}
