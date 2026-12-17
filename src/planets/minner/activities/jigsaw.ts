export const columns = 4;
export const rows = 3;
export const board = `0 0 ${columns * 100} ${rows * 100}`;

// Each cut belongs to both neighbours. Its signed depth points right or down.
type Cut = [center: number, depth: number, radius: number];
const vertical: Cut[][] = [
  [[44, 19, 12], [56, -17, 10], [48, 18, 11]],
  [[53, -18, 11], [43, 19, 12], [58, -16, 10]],
  [[48, -16, 10], [55, -18, 11], [42, 19, 12]]
];
const horizontal: Cut[][] = [
  [[55, -18, 11], [43, 17, 10], [51, 19, 12], [46, -16, 10]],
  [[44, 19, 12], [54, -18, 11], [45, 16, 10], [56, 18, 11]]
];

// Travel clockwise around a piece. Reversing the edge mirrors its center
// along the travel axis, keeping the same tab on the same side of the cut.
function edge(x: number, y: number, dx: number, dy: number, cut?: Cut) {
  const point = (along: number, across = 0) =>
    `${x + dx * along + Math.abs(dy) * across} ${y + dy * along + Math.abs(dx) * across}`;
  if (!cut) return "L" + point(100);
  const [center, depth, r] = cut;
  const mid = dx + dy > 0 ? center : 100 - center;
  const p = (u: number, v: number) => point(mid + u * r, v * depth);
  return `C${p(-1, -.14)} ${p(-.34, -.1)} ${p(-.75, .28)}
          C${p(-1.34, .84)} ${p(-.62, 1)} ${p(0, 1)}
          C${p(.62, 1)} ${p(1.34, .84)} ${p(.75, .28)}
          C${p(.34, -.1)} ${p(1, -.14)} ${point(100)}`;
}

export const shapes = Array.from({ length: columns * rows }, (_, i) => {
  const col = i % columns, row = Math.floor(i / columns);
  const x = col * 100, y = row * 100;
  const top = horizontal[row - 1]?.[col], right = vertical[row][col];
  const bottom = horizontal[row]?.[col], left = vertical[row][col - 1];
  const east = edge(x + 100, y, 0, 1, right);
  const south = edge(x + 100, y + 100, -1, 0, bottom);
  return {
    viewBox: `${x} ${y} 100 100`,
    // Signed distances out from the square, clockwise from the top.
    edges: [-(top?.[1] ?? 0), right?.[1] ?? 0, bottom?.[1] ?? 0, -(left?.[1] ?? 0)],
    outline: `M${x} ${y}` + edge(x, y, 1, 0, top) + east + south + edge(x, y + 100, 0, -1, left) + "Z",
    seams: (right ? `M${x + 100} ${y}` + east : "") + (bottom ? `M${x + 100} ${y + 100}` + south : "")
  };
});

export const seams = shapes.map(shape => shape.seams).join("");

// A loose piece sits inside its slot, clear of tabs from locked neighbours.
export function looseTransform(pieces: number[], slot: number) {
  const neighbours = [slot - columns, slot + 1, slot + columns, slot - 1];
  const [top, right, bottom, left] = shapes[slot].edges.map((depth, side) => {
    const n = neighbours[side];
    return pieces[n] === n ? Math.max(0, -depth) : 0;
  });
  const [t, r, b, l] = shapes[pieces[slot]].edges.map(depth => Math.max(0, depth));
  const scale = Math.min(.78, (90 - left - right) / (100 + l + r), (90 - top - bottom) / (100 + t + b));
  const x = (left - right + scale * (l - r)) / 2;
  const y = (top - bottom + scale * (t - b)) / 2;
  return `translate(${x}%, ${y}%) scale(${scale})`;
}
