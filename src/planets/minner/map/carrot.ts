import { spritePainter } from "./sprite";

const paint = spritePainter({
  "#": "#321c32", r: "#b43d20", o: "#f77621", y: "#ffaf31", h: "#ffe48b",
  d: "#153d3b", g: "#399451", l: "#a5dc60"
});

const carrot = [
  "......................dd...",
  ".................###.dld.dd",
  ".............####hyoglgddld",
  "........#####hyhyyoodgggld.",
  "...#####hyyoyyyoooorgdddd..",
  ".##yyyoyyooooorooorr#dgld..",
  "#oooooooorrrooorrr##..dgd..",
  ".###rrrrr#########.....dd..",
  "....#####.................."
];

export function drawCarrot(c: CanvasRenderingContext2D, x: number, y: number, size: number, tilt = 0) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(tilt);
  c.scale(size, size);
  paint(c, carrot, -13, -5);
  c.restore();
}

// North-facing sprites hide the centre of the carrot behind the cheeks.
export function carry(c: CanvasRenderingContext2D, view: "south" | "north" | "side", walking: boolean, lift = 0) {
  if (view === "north") drawCarrot(c, 0, -48 - lift, 2.7);
  else if (view === "side") drawCarrot(c, walking ? 40 : 31, (walking ? -37 : -54) - lift, 1.65, -.28);
  else drawCarrot(c, walking ? 0 : 5, (walking ? -39 : -48) - lift, 1.8);
}
