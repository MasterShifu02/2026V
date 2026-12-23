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

type Foot = [x: number, y: number, angle: number];

const home: Foot[] = [[495, 836, .08], [542, 831, -.14]];
// The pair turns beside the journal, then passes between the chair and firewood.
// Each entry is a landing, alternating feet. The return retraces the same prints.
const prints: Foot[] = [
  ...home,
  [469, 788, 2.66], [503, 745, 2.92],
  [441, 707, 2.86], [472, 663, 2.72],
  [410, 629, 2.43], [392, 562, 2.14],
  [343, 600, 1.66], [293, 549, 1.6],
  [249, 597, 1.58], [225, 553, 1.86],
  [177, 589, 2.21], [208, 552, 2.36]
];
const stepTime = .29;
const depart = 3.2;
const travel = (prints.length - 2) * stepTime;
const ignite = depart + travel + .85;
const returnAt = ignite + 1.4;
const homeAt = returnAt + travel;

function ease(t: number) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function drawFoot(c: CanvasRenderingContext2D, tile: HTMLCanvasElement, foot: Foot, lift: number) {
  const [x, y, angle] = foot;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.fillStyle = "#300f24a8";
  c.beginPath();
  c.ellipse(1, 23 - 7 * Math.abs(Math.sin(angle)), 23, 8, -.12, 0, 2 * Math.PI);
  c.fill();
  c.translate(0, -Math.round(lift));
  c.rotate(angle);
  c.drawImage(tile, -22, -32, 44, 64);
  c.restore();
}

function stride(i: number, elapsed: number): [Foot, number] {
  const returning = elapsed >= returnAt;
  const beat = (elapsed - (returning ? returnAt : depart)) / stepTime - (returning ? 1 - i : i);
  const step = Math.max(0, Math.min(prints.length / 2 - 2, Math.floor(beat / 2)));
  const t = ease(beat - step * 2);
  const index = returning ? prints.length - 2 + i - step * 2 : i + step * 2;
  const [x, y, angle] = prints[index];
  const [nx, ny, next] = prints[index + (returning ? -2 : 2)];
  const turn = returning && step > 0 ? angle - Math.PI : angle;
  const end = returning && index > 3 ? next - Math.PI : next;
  const tap = i === 1 ? Math.max(0, 1 - Math.abs(elapsed - ignite + .6) / .25) : 0;
  const lift = Math.sin(t * Math.PI) * 13 + tap * 8;
  return [[x + (nx - x) * t, y + (ny - y) * t, turn + (end - turn) * t], lift];
}

export class Slippers {
  private tile = slipper();
  private wait = 12 + Math.random() * 168;
  private shifted = false;
  private elapsed = Infinity;
  private cameraStart = 0;
  private following = false;

  start(view: HTMLElement) {
    this.elapsed = 0;
    this.cameraStart = view.scrollLeft;
    this.following = true;
    this.shifted = false;
    this.wait = 120 + Math.random() * 150;
  }

  releaseCamera() { this.following = false; }
  get active() { return this.elapsed < homeAt + 2; }
  get fireAge() { return this.elapsed - ignite; }

  advance(dt: number, reduced: boolean, view: HTMLElement, roomWidth: number) {
    if (reduced) {
      this.elapsed = Infinity;
      return;
    }
    if (!this.active) {
      this.wait -= dt;
      if (this.wait < -1) {
        this.shifted = !this.shifted;
        this.wait = 120 + Math.random() * 150;
      }
      return;
    }
    this.elapsed += dt;
    if (!this.following || view.scrollWidth <= view.clientWidth) return;
    const t = this.elapsed;
    const progress = ease((t - depart) / travel) - ease((t - returnAt) / travel);
    const focus = Math.max(0, (518 - 372 * progress) * view.scrollWidth / roomWidth - view.clientWidth / 2);
    const pan = ease((t - 1.4) / 1.5) - ease((t - homeAt - .35) / 1.5);
    view.scrollLeft = this.cameraStart + (focus - this.cameraStart) * pan;
  }

  draw(c: CanvasRenderingContext2D) {
    c.save();
    c.imageSmoothingEnabled = false;
    for (let i = 0; i < 2; i++) {
      if (this.active) {
        drawFoot(c, this.tile, ...stride(i, this.elapsed));
        continue;
      }
      // A rare shuffle, with one slipper trailing the other by half a second.
      const first = this.shifted ? 1 : 0;
      const t = Math.max(0, Math.min(1, (-this.wait - (i === first ? 0 : .48)) / .36));
      const lift = Math.sin(Math.PI * t);
      const step = this.shifted ? 1 - t : t;
      const [x, y, angle] = home[i];
      drawFoot(c, this.tile, [x - step * (7 - i * 3), y + step * (6 - i * 2), angle + .13 * lift], 5 * lift);
    }
    c.restore();
  }
}
