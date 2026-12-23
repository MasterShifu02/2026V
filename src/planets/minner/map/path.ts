import { canWalk, clearLine, distance, world, type Point } from "./world";

const step = 10;
export function makeRouter(size: typeof world, allowed: typeof canWalk, visible: typeof clearLine) {
  const columns = Math.ceil(size.width / step);
  const cells = Array.from({ length: columns * Math.ceil(size.height / step) }, (_, i) => ({
    x: (i % columns) * step,
    y: Math.floor(i / columns) * step
  }));
  const offsets = [1, -1, columns, -columns, columns + 1, columns - 1, 1 - columns, -1 - columns];
  const ground = cells.map(allowed);

  function closestCell(point: Point) {
    const center = Math.round(point.y / step) * columns + Math.round(point.x / step);
    return [center, ...offsets.map(offset => center + offset)]
      .filter(index => ground[index] && visible(point, cells[index]))
      .sort((a, b) => distance(point, cells[a]) - distance(point, cells[b]))[0];
  }

  // Search only on a new click. Trim the grid route to a few straight, unobstructed legs.
  return function route(from: Point, to: Point): Point[] {
    if (!allowed(to)) return [];
    if (visible(from, to)) return [to];

    const first = closestCell(from);
    const last = closestCell(to);
    if (first === undefined || last === undefined) return [];
    const previous = new Int32Array(cells.length).fill(-1);
    previous[first] = first;
    const queue = [first];
    for (let i = 0; i < queue.length && previous[last] === -1; i++) {
      const here = queue[i];
      for (const offset of offsets) {
        const next = here + offset;
        if (!ground[next] || previous[next] !== -1) continue;
        if (Math.abs(offset) !== 1 && Math.abs(offset) !== columns) {
          const side = Math.sign(offset);
          if (!ground[here + side * columns] || !ground[next - side * columns]) continue;
        }
        previous[next] = here;
        queue.push(next);
      }
    }
    if (previous[last] === -1) return [];

    const reversed = [to];
    for (let i = last; i !== first; i = previous[i]) reversed.push(cells[i]);
    reversed.push(cells[first]);
    const path: Point[] = [];
    let current = from;
    while (reversed.length) {
      const index = reversed.findIndex(point => visible(current, point));
      if (index < 0) return [];
      current = reversed[index];
      path.push(current);
      reversed.length = index;
    }
    return path;
  };
}

export const route = makeRouter(world, canWalk, clearLine);
