import { mix, tau } from "../../../../universe/travel/light";
import { snowball } from "./field";

// Distances in the rolling field. Neighbours settle a few pixels into the snow.
export const layers = [
  { radius: 53, height: 53, spin: .6 },
  { radius: 39, height: 137, spin: 2.3 },
  { radius: 35, height: 203, spin: -.8 }
];
export const buildScale = 1.65;

// Positions in figure coordinates, relative to the ground between the feet.
export const centres = layers.map(layer => -layer.height / buildScale);
// Keep the tap target, sparkle and speech bubble on the same head in both views.
export const noseSpot = { x: -7, y: centres[2] };
export const headEdge = (layers[2].radius + 2) / buildScale;
export const attachments = [
  [-35, centres[1] - 3], [35, centres[1] - 3], [0, centres[2] - 30],
  [0, centres[1]], [0, centres[0] - 10], [0, centres[0] + 10], [noseSpot.x, noseSpot.y]
];

// The final outline of each section, clockwise from its left edge. Convert
// quadratic sections to cubic so each one can grow out of a circular arc.
type Curve = [number, number, number, number] | [number, number, number, number, number, number];
function outline(start: number, ...curves: Curve[]) {
  let [x, y] = curves[curves.length - 1].slice(-2);
  const step = tau / curves.length;
  const handle = 4 / 3 * Math.tan(step / 4);
  const segments = curves.map((curve, i) => {
    const a = start + i * step, b = a + step;
    const [u, v] = curve;
    const [endX, endY] = curve.slice(-2);
    const controls = curve.length === 6 ? curve : [
      mix(x, u, 2 / 3), mix(y, v, 2 / 3), mix(endX, u, 2 / 3), mix(endY, v, 2 / 3), endX, endY
    ];
    x = endX;
    y = endY;
    return {
      circle: [Math.cos(a) - handle * Math.sin(a), Math.sin(a) + handle * Math.cos(a),
        Math.cos(b) + handle * Math.sin(b), Math.sin(b) - handle * Math.cos(b), Math.cos(b), Math.sin(b)],
      controls
    };
  });
  return { start, x, y, segments };
}

const profiles = [
  outline(Math.PI, [-31,-56,-4,-56], [25,-57,30,-24], [35,-6,5,-6], [-31,-5,-31,-22]),
  outline(Math.PI, [-19,-27,0,-27], [18,-27,18,-12], [18,2,0,2], [-18,2,-18,-12]),
  outline(Math.PI * .7, [-23,-14,-25,-32], [-28,-44,-19,-51], [-14,-57,-17,-70,0,-70],
    [15,-71,19,-53], [20,-49,30,-46,25,-29], [21,-10,13,-5], [0,3,-15,-5])
];
const finalShapes: Path2D[] = [];

export function section(c: CanvasRenderingContext2D, index: number, y: number, r: number, amount: number) {
  const { radius, spin } = layers[index];
  c.save();
  c.translate(0, y);
  c.scale(1 / buildScale, 1 / buildScale);
  if (!amount) {
    snowball(c, 0, 0, radius, spin);
  } else {
    const profile = profiles[index];
    let path = amount === 1 ? finalShapes[index] : undefined;
    if (!path) {
      path = new Path2D();
      const px = (a: number, b: number) => mix(radius * a, buildScale * b, amount);
      path.moveTo(px(Math.cos(profile.start), profile.x), px(Math.sin(profile.start), profile.y - y));
      for (const { circle, controls } of profile.segments) {
        const [a,b,d,e,x,end] = circle.map((n, i) => px(n, controls[i] - (i % 2 ? y : 0)));
        path.bezierCurveTo(a, b, d, e, x, end);
      }
      path.closePath();
      if (amount === 1) finalShapes[index] = path;
    }
    snowball(c, 0, 0, mix(radius, r * buildScale, amount), spin, path, amount);
  }
  c.restore();
}
