import { mix, smooth, tau } from "../../../../universe/travel/light";
import { spritePainter } from "../sprite";

type Pen = CanvasRenderingContext2D;
const outline = "#291c32";
const coat = "#ed9141";
const shade = "#ab5033";
const stamp = spritePainter({
  "#": outline, o: coat, b: shade, r: "#7e3831", h: "#ffb25e",
  c: "#ffebc9", s: "#d6a7a0", p: "#ffa487", w: "#fffaf3",
  y: "#ffce32", l: "#fffa92"
});

const flank = [
  "...######..........##.",
  "..#bhhhbb###.....##ch#",
  ".#ohccohbhhh#####ohcc#",
  "#ohhoohccoohhhohocccs#",
  "#cooccboohcchooocccc#.",
  "#cooooochooooooccccs#.",
  "#scoooooooccooocccs#..",
  ".#cooooooohhoocccss#..",
  "..#booooccccccccss#...",
  "...#bbccsssssssss#....",
  "....#############....."
];

const chest = [
  "...######...",
  "..#ohhhho#..",
  ".#ohccccho#.",
  "#ooccccccbo#",
  "#occcwcccsb#",
  "#ooccccccsb#",
  "#bocccccssb#",
  ".#bosccssb#.",
  ".#bbosssbb#.",
  "..#bbbbbb#..",
  "...######..."
];

const tail = [
  "..##...",
  ".#wc#..",
  ".#wc#..",
  "#wccc#.",
  "#cccsc#",
  ".#ccss#",
  "..#sso#",
  "...#bo#",
  "....##."
];

const bib = [
  "..#oocc#..",
  "..#boccc#.",
  "..#ooccc#.",
  "..#occccs#",
  ".#bocwccs#",
  ".#occwcc#.",
  "#bocccccc#",
  ".ooccccs#.",
  "oocccsc#..",
  ".oocscs...",
  "..occs....",
  "...cs....."
];

const ear = [
  ".###..",
  "#ccp#.",
  "#cppp#",
  "#cppp#",
  ".#cpp#",
  ".#bcc#",
  "..#bo#",
  "...##."
];
const floppy = [
  "....###",
  "..##pc#",
  ".#pppc#",
  "#cppc#.",
  "#bc##..",
  ".##...."
];

const head = [
  "....##.##....",
  "..##bb#hb##..",
  ".#bobbbbboh#.",
  "#boobbbboocc#",
  "#ooccccooccw#",
  "#ocrrccooc###",
  "#occwrwcoo#w#",
  "#ocw###coo###",
  ".#cw#w#coocc#",
  ".#oc###oocc###",
  "..#oooccccw##",
  "...#bocc##c#.",
  "....##scp##..",
  "......####..."
];
const forward = [
  "....##.##....",
  "..##bb#hb##..",
  ".#bobbbbboh#.",
  "#boobbbbbooo#",
  "#occcoobccco#",
  "#ccrrcocrrcc#",
  "#c###coc###c#",
  "#c#w#oho#w#c#",
  ".####oco####.",
  ".#oocc#ccoo#.",
  "..#cc###cc#..",
  "...#cc#cc#...",
  "....#cpc#....",
  ".....###....."
];

const wings = [
  ["..##....", ".#ly#..#", ".#yy#.#.", "..#yy#..", ".#yy#...", ".###...."],
  ["...##...", "...#l#.#", "...#y##.", "...#y#..", "...##...", "..##...."],
  ["..##.##.", ".#ly#yl#", ".#yy#yy#", "..#y#y#.", ".#y###y#", "..##.##."]
];

// Paint a jointed leg on the same integer grid as the coat. The far
// hooves stop a little higher in the frame, in the shadow of the body.
function leg(c: Pen, x: number, hip: number, front: boolean, far: boolean, spread: number,
             scramble: number, phase: number) {
  const kick = Math.sin(phase) * scramble;
  const lift = Math.max(0, Math.cos(phase)) * scramble;
  const foot = x + (front ? 1 : -1) * (1 + 12 * spread + (far ? -2 : 2)) + 6 * kick;
  const ground = (far ? -3 - 2 * spread : -1) - 5 * lift;
  const knee = mix(x, foot, .46) + (front ? -1 : 2) - 2 * lift;
  const bend = mix(hip, ground, .48) - (front ? 0 : 1) - (far ? 2 * spread : 0);
  for (const edge of [true, false]) {
    c.fillStyle = edge ? outline : far ? shade : coat;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const u = Math.round(t < .5 ? mix(x, knee, t * 2) : mix(knee, foot, t * 2 - 1));
      const v = Math.round(t < .5 ? mix(hip, bend, t * 2) : mix(bend, ground, t * 2 - 1));
      const r = Number(edge) + Number(i < 6);
      c.fillRect(u - r, v - r, 1 + r * 2, 1 + r * 2);
    }
  }
  if (!far) {
    c.fillStyle = coat;
    c.fillRect(x - 1, hip - 2, 3, 3);
    c.fillStyle = "#ffb25e";
    c.fillRect(x, hip - 2, 1, 2);
  }
  c.fillStyle = outline;
  c.fillRect(Math.round(foot) - 1, Math.round(ground), 3, 2);
}

function face(c: Pen, x: number, y: number, facing: number, twitch: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (facing < 0) c.scale(-1, 1);
  stamp(c, ear, -8, -5 + twitch);
  stamp(c, floppy, 3, -2 - twitch);
  stamp(c, facing ? head : forward, -6, 0);
  c.restore();
}

// At the turn the hindquarters pass behind the chest. The butterfly
// follows the tip of the tail, even when the fawn faces away.
export function drawFawn(c: Pen, t: number) {
  const struggle = smooth(1.8, 2.1, t) * smooth(3.48, 3.08, t);
  const slip = smooth(3.96, 4.29, t);
  const spread = 1 - smooth(2, 3.46, t) + slip;
  const spin = 1 - 2 * smooth(4.42, 5.19, t);
  const side = Math.abs(spin);
  const phase = tau * 3.6 * t;
  const bounce = 1.6 * Math.sin(17 * (t - 4)) * slip * smooth(4.9, 4.3, t);
  const hip = Math.round(-16 + 9 * spread + struggle * Math.sin(phase) + bounce);
  const tailX = Math.round(-13 * spin);
  const tailY = hip - 11 + Math.round(Math.sin(8 * t) + struggle);
  const neck = Math.round(7 * side);
  const shoulder = Math.max(3, neck);
  const stretch = Math.round(3 * (1 - spread));
  c.save();
  if (spin < 0) c.scale(-1, 1);
  stamp(c, tail, -Math.abs(tailX) - 2, tailY);
  const reach = spread * side;
  for (const far of [true, false]) {
    if (!far) stamp(c, side < .52 ? chest : flank, side < .52 ? -6 : -11, hip - 6);
    leg(c, -shoulder, hip, false, far, reach, struggle, phase + (far ? Math.PI : 0));
    leg(c, shoulder, hip, true, far, reach, struggle, phase + (far ? 0 : Math.PI));
  }
  const turn = (t > 3.18 && t < 3.36) || side < .46;
  const lookBack = t >= 3.36 && spin > 0;
  stamp(c, bib, neck - 5, hip - 9 - stretch);
  face(c, neck + (lookBack ? -2 : turn ? 0 : 2), hip - 19 - stretch, turn ? 0 : lookBack ? -1 : 1,
    Math.round(Math.sin(t * 7) * (.6 + struggle)));
  c.restore();

  return { x: tailX, y: tailY };
}

// Lift clear of the turning ears, then settle back onto the same tuft.
export function drawButterfly(c: Pen, t: number, tailX: number, tailY: number) {
  if (t < 1.36) return;
  const flight = smooth(3.19, 1.36, t);
  const flutter = smooth(4.32, 4.78, t) * smooth(5.42, 4.83, t);
  const x = mix(tailX, -12, flight) + 5 * flight * Math.sin(6 * t);
  const y = tailY - flight * (21 + 6 * Math.sin(10 * t)) - 19 * flutter;
  const flap = Math.floor(t * (flight || flutter ? 14 : 5)) % 4;
  const wing = flight || flutter ? [0, 1, 2, 1][flap] : flap === 3 ? 1 : 0;
  stamp(c, wings[wing], Math.round(x) - 3, Math.round(y) - 5);
}
