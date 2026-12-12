import { spritePainter } from "./sprite";

const paint = spritePainter({
  "#": "#140e25", b: "#142850", B: "#365995", w: "#fff5da", s: "#95bde6",
  c: "#67371c", h: "#b76a31", H: "#e89e42", y: "#ffd368", g: "#548338",
  f: "#ffce99", p: "#f28e6f", r: "#660927", R: "#ff253e", a: "#ff9270"
});

// The small figure on the map stands on the same pedestal as the original artwork.
const adi = [
  "......####..####....",
  "....##hHHH##Hyyy#...",
  "...#hHHyyyyyyHHHy#..",
  "..#hHyyHHHhhhHHHyy#.",
  ".#hHyHhhhHHyyhhHHy#.",
  ".#hHhhHHHhhhhhccHy#.",
  "#hhhHHhhhcccfffcHH#.",
  ".#hhccccfffcffffch#.",
  ".#hcffffffffffffch#.",
  ".#hcffcccffffccffh#.",
  ".#cffffffffffffffc#.",
  "#pfpff#wfffff#wfff#.",
  "#pfpff##fffff##fff#.",
  ".##pff##fffff##ff#..",
  "..#fppffcfffcfppf#..",
  "...#fffffcccffff#...",
  "....#pfffffffff#....",
  ".....##pffffp##.....",
  "....#Bb######bB#....",
  "...#Bbwfw##wfwBb#...",
  "..#Bbwwsw##wswwbB#..",
  "..#B#bwfw##wfwb#B#..",
  ".#Bb#bwbwBbwbb#bB#..",
  ".#Bb#bbwbswbb#BbB#..",
  "#Bb#bbbswbbbybb#bB#.",
  "#bB#bbbwybbbybBbbb#.",
  ".#bB#bywybyybb#sys#.",
  ".##wwbcybbbbb#bybb#.",
  "..#fff#bb##bbbyb##..",
  "...#ff#bbbbbbB###...",
  "....##BBBBbbBB##....",
  "....##bBb##bBb##....",
  ".....#bBb##bBb#.....",
  ".....#bBb##bBb#.....",
  ".....#bBb##bBb#.....",
  "....##bbb##bbb##....",
  "...#sbbbb##bbbbs#...",
  "...##############..."
];

const rose = [
  "....rr.rrr.",
  "...raRrRawr",
  "...rRRRrRRy",
  "...raRrRRaw",
  "....rRRRry.",
  ".....rrrg..",
  ".gg..gg....",
  "..gg.g.gg..",
  "...ggggg...",
  "....g......",
  "...g.......",
  "..g........"
];

export function drawMiniature(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(1198, 460);
  c.scale(2, 2);
  paint(c, adi, 0, 0);
  paint(c, rose, 15, 15);
  c.restore();
}
