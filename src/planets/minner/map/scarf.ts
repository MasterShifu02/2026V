type Pen = CanvasRenderingContext2D;
export type Breeze = { strength: number; time: number; fur: HTMLImageElement };

// Coordinates in each original sprite cell. The pivot sits just under
// the collar. The angle is measured from straight down towards the left.
type Cut = {
  x: number; y: number; angle: number;
  cloth: string;
  edge?: string;
  heart?: [number, number, number];
  hem?: [number, number];
};

const front: Cut = {
  x: 85, y: 147, angle: .36,
  cloth: "M76 141Q59 147 51 174L52 180Q44 190 45 199Q63 209 89 210Q95 208 90 188L92 183 94 149Z",
  heart: [91, 143, 10], hem: [71, 181]
};
const profile: Cut = {
  x: 133, y: 143, angle: .47,
  cloth: "M125 135Q98 141 87 164L89 167Q76 178 77 188Q97 201 122 203Q132 203 127 180L130 177 141 144Z",
  heart: [141, 138, 10], hem: [109, 170]
};
const back: Cut = {
  x: 70, y: 137, angle: .41, hem: [52, 171],
  cloth: "M66 132Q46 140 33 168L36 171Q23 182 27 190Q44 205 68 203Q71 199 68 180L71 176 82 140Z",
  edge: "M58 118Q41 138 43 160L48 156Q34 172 39 189L43 185 40 205 52 218H98V118Z"
};

// The hanging end changes position with each of the four steps.
const fronts: Cut[] = [
  { x: 64, y: 114, angle: .54, cloth: "M59 111Q49 114 36 129Q40 139 64 145L70 116Z" },
  { x: 63, y: 114, angle: .48, cloth: "M57 110Q43 115 36 129Q42 141 66 143L69 116Z" },
  { x: 63, y: 114, angle: .4, cloth: "M58 111Q48 114 40 133Q45 143 68 145L71 115Z" },
  { x: 62, y: 114, angle: .37, cloth: "M58 110Q48 116 41 134Q45 143 71 145L72 116Z" }
];
const sides: Cut[] = [
  { x: 92, y: 103, angle: 1.52, cloth: "M86 97L61 90Q53 91 60 115Q61 119 73 111L96 106Z" },
  { x: 91, y: 103, angle: 1.52, cloth: "M86 95L60 90Q52 90 60 115Q62 118 72 111L94 105Z" },
  { x: 94, y: 103, angle: 1.73, cloth: "M87 95L64 84Q54 85 60 110Q66 105 94 108Z" },
  { x: 97, y: 104, angle: 1.47, cloth: "M88 97L63 91Q55 91 65 117L76 113 101 109Z" }
];
const rear: Cut = {
  x: 127, y: 89, angle: -.48,
  cloth: "M128 80Q141 85 147 105L127 114 123 92Z",
  edge: "M120 68Q131 90 129 102L126 99 126 112 120 124H100V67Z"
};

const chest = "M46 104Q37 115 43 125L45 120Q42 131 52 140L53 137 62 153H82V100Z";
const layers = new WeakMap<HTMLImageElement, Map<number, { body: HTMLCanvasElement; flap: Path2D }>>();

// Separate the wool once at the original resolution, before downsampling.
// The fur beneath it comes from Freia's back in the sitting sheet.
function separate(sheet: HTMLImageElement, col: number, row: number, cell: number, cut: Cut, fur: HTMLImageElement) {
  let frames = layers.get(sheet);
  if (!frames) layers.set(sheet, frames = new Map());
  const index = row * 4 + col;
  const cached = frames.get(index);
  if (cached) return cached;

  const body = document.createElement("canvas");
  body.width = body.height = cell;
  const c = body.getContext("2d");
  if (!c) return;
  const flap = new Path2D(cut.cloth);
  c.drawImage(sheet, col * cell, row * cell, cell, cell, 0, 0, cell, cell);
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.lineJoin = "round";
  c.shadowBlur = 5;
  c.shadowColor = "#000";
  c.lineWidth = 5;
  c.stroke(flap);
  c.fill(flap);
  c.shadowBlur = 0;
  c.globalCompositeOperation = "destination-over";
  const walking = sheet !== fur;
  const edge = cut.edge ?? (walking && row === 0 ? chest : undefined);
  if (edge) {
    const outline = new Path2D(edge);
    c.strokeStyle = "#301d42";
    c.lineWidth = 3;
    if (cut !== rear) c.stroke(outline);
    c.clip(outline);
  }
  if (cut === front) {
    c.clip(new Path2D("M56 133H106V219H54L41 199V163Z"));
  }
  if (walking && row === 1) {
    c.drawImage(fur, 337, 418, 55, 55, 49, 78, 58, 46);
  } else {
    const scale = walking ? .6 : 1;
    c.translate(cut.x, cut.y);
    c.scale(scale, scale);
    c.drawImage(fur, 333, 414, 54, 61, -64, -21, 96, 100);
  }
  c.restore();
  // Keep the stitches under the knot attached even at full lift.
  c.beginPath();
  c.arc(cut.x, cut.y, walking ? 7 : 12, 0, Math.PI * 2);
  c.clip();
  c.drawImage(sheet, col * cell, row * cell, cell, cell, 0, 0, cell, cell);
  const layer = { body, flap };
  frames.set(index, layer);
  return layer;
}

// Bend at the knitted band. Overlap the two pieces inside the band so
// a change in the angle of the tassels never opens a gap in the wool.
function drawWool(c: Pen, cut: Cut, flap: Path2D, paint: () => void, flutter: number) {
  if (!cut.hem) {
    c.clip(flap);
    paint();
    return;
  }
  const [x, y] = cut.hem;
  const tilt = Math.atan2(cut.x - x, y - cut.y);
  for (const fringe of [false, true]) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt + (fringe ? flutter : 0));
    c.beginPath();
    c.rect(-80, fringe ? -4 : -80, 160, 84);
    c.clip();
    c.rotate(-tilt);
    c.translate(-x, -y);
    c.clip(flap);
    paint();
    c.restore();
  }
}

// Draw the original wool and tassels separately from the body. Restore
// the small patch of fur they normally cover, then pin the heart on top.
export function scarfFrame(c: Pen, sheet: HTMLImageElement, col: number, row: number,
  cell: number, size: number, x: number, y: number, breeze?: Breeze) {
  const sx = col * cell, sy = row * cell;
  if (!breeze || Math.abs(breeze.strength) < .02) {
    c.drawImage(sheet, sx, sy, cell, cell, x, y, size, size);
    return;
  }
  const sitting = sheet === breeze.fur;
  const cut = sitting ? (row === 0 ? front : col === 0 ? profile : back)
    : row === 0 ? fronts[col] : row === 1 ? sides[col] : rear;
  const { strength, time } = breeze;
  const wave = .15 * Math.sin(5.8 * time) + .08 * Math.sin(9 * time);
  const target = strength < 0 ? 1.69 : -1.04;
  const turn = Math.abs(strength) * (target - cut.angle + wave);
  const flutter = strength * (.21 * Math.sin(time * 7.3 - 1) + .11 * Math.sin(11 * time));
  const layer = separate(sheet, col, row, cell, cut, breeze.fur);
  if (!layer) {
    c.drawImage(sheet, sx, sy, cell, cell, x, y, size, size);
    return;
  }
  const paint = () => c.drawImage(sheet, sx, sy, cell, cell, 0, 0, cell, cell);
  c.save();
  c.translate(x, y);
  c.scale(size / cell, size / cell);
  c.drawImage(layer.body, 0, 0);
  c.save();
  c.translate(cut.x, cut.y);
  c.rotate(turn);
  c.translate(-cut.x, -cut.y);
  drawWool(c, cut, layer.flap, paint, flutter);
  c.restore();
  const heart = cut.heart ?? (!sitting && row === 0 ? [69, 112, 7] as const : undefined);
  if (heart) {
    c.beginPath();
    c.arc(...heart, 0, Math.PI * 2);
    c.clip();
    paint();
  }
  c.restore();
}
