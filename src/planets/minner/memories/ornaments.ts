import { dot, glow, smooth, star } from "../../../universe/travel/light";
import { timeline } from "./trips";

// Branch anchors on winter.webp, ordered from the bottom of the tree up.
const branches = [
  [627, 581],
  [710, 565],
  [655, 539],
  [698, 513],
  [665, 485],
  [688, 591],
  [638, 516],
  [676, 561],
  [724, 543],
  [685, 471]
];
const glass = [
  { night: "#62263e", day: "#e53829", note: 523 },
  { night: "#29496b", day: "#24cdd4", note: 587 },
  { night: "#625034", day: "#f4a724", note: 659 },
  { night: "#473467", day: "#c988ff", note: 698 },
  { night: "#385560", day: "#80e6a9", note: 784 },
  { night: "#6d355c", day: "#ff83ae", note: 880 },
  { night: "#30457a", day: "#699fff", note: 988 }
];

export function ornamentsFor(stations: string[]) {
  return timeline.flatMap((trip, i) => {
    if (!stations.includes(trip.id)) return [];
    const [x, y] = branches[i % branches.length];
    return [{ x, y, trip, ...glass[i % glass.length] }];
  });
}

export type Ornament = ReturnType<typeof ornamentsFor>[number];

export function drawOrnaments(
  c: CanvasRenderingContext2D,
  ornaments: Ornament[],
  powered: boolean,
  dawn: number,
  time: number
) {
  // The first full lap starts the chimes. Until then only moonlight catches the glass.
  ornaments.forEach(({ x, y, night, day }, i) => {
    const cue = 0.74 + (1.16 * i) / ornaments.length;
    const light = powered ? 1 : smooth(cue, cue + 0.24, dawn);
    c.save();
    c.translate(x, y);
    c.fillStyle = light ? "#cf9247" : "#78667c";
    c.fillRect(-1, -17, 2, 9);
    c.fillRect(-4, -11, 8, 5);
    dot(c, 0, 1, 10, "#191329");
    dot(c, 0, 0, 8, night);
    dot(c, -3, -4, 2.3, "#9baccd");
    if (light) {
      c.globalAlpha = light;
      glow(c, 0, 0, 27, day, 0.68);
      dot(c, 0, 0, 9, "#ffcf6a");
      dot(c, 0, 0, 7.5, day);
      dot(c, -3, -3, 2.4, "#fffddf");
      const sparkle = Math.pow(Math.max(0, Math.cos(1.7 * time - i * 2.4)), 12);
      star(c, 3, 1, 3 + 5 * sparkle, "#ffffdc");
    }
    c.restore();
  });
}
