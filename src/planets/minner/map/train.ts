import { track, type Direction, type Point } from "./world";
import { glow, steam } from "./weather";

const tau = Math.PI * 2;
const parked = Math.PI / 2 + .29;
const spacing = [0, 122, 221];
const ink = "#21152e";
const gold = "#ffbf50";
const squash = track.ry / track.rx;

// Project the sides and roofs separately. The wheels follow the track while the
// chimney remains upright, even at the ends of the oval.
function carriage(angle: number, index: number, platform = false) {
  // The close-up looks across a straight platform, without the curve of the oval.
  if (platform) return {
    index, side: 1, front: -1,
    project(forward = 0, across = 0, height = 0) {
      return { x: 570 + spacing[index] - forward, y: 760 + across * .4 - height };
    }
  };
  const a = angle - spacing[index] / track.rx;
  const x = Math.cos(a), y = Math.sin(a);
  const depth = .87 + .13 * y;
  function project(forward = 0, across = 0, height = 0) {
    return {
      x: track.x + x * (track.rx + across * depth) - y * forward,
      y: track.y + (y * (track.rx + across * depth) + x * forward) * squash - height * depth
    };
  }
  return { index, project, side: y > 0 ? 1 : -1, front: x > 0 ? 1 : -1 };
}
type Carriage = ReturnType<typeof carriage>;

export function onTrain(point: Point, angle: number) {
  return spacing.some((_, i) => {
    const { project } = carriage(angle, i);
    const half = i === 0 ? 58 : 36;
    return [-half, 0, half].some(offset => {
      const middle = project(offset, 0, 33);
      return Math.abs(point.x - middle.x) < 42 && Math.abs(point.y - middle.y) < 54;
    });
  });
}

type Lighting = { engineOn: boolean; warmth: number; platform?: boolean };

function drawCar(c: CanvasRenderingContext2D, car: Carriage, angle: number, time: number, lighting: Lighting, wind: number) {
  const { index, project: p, side, front } = car;
  const engine = index === 0;
  const length = engine ? 68 : 43;
  const cold = lighting.warmth < .5;
  const red = index === 2 ? (cold ? "#224656" : "#19705b") : (cold ? "#702e49" : "#c62e33");
  const trim = cold ? "#827183" : gold;
  const dark = index === 2 ? "#19454a" : "#792239";
  function face(color: string, points: Point[], lineWidth = 2.5, edge = ink) {
    c.beginPath();
    for (const point of points) c.lineTo(Math.round(point.x), Math.round(point.y));
    c.closePath();
    c.fillStyle = color;
    c.fill();
    if (lineWidth) {
      c.strokeStyle = edge;
      c.lineWidth = lineWidth;
      c.stroke();
    }
  }
  function block(u: number, size: number, w: number, bottom: number, top: number, wall: string, end: string, lid: string) {
    const a = u - size, b = u + size, v = side * w, edge = u + front * size;
    face(wall, [p(a,v,bottom),p(b,v,bottom),p(b,v,top),p(a,v,top)]);
    face(end, [p(edge,-w,bottom),p(edge,w,bottom),p(edge,w,top),p(edge,-w,top)]);
    face(lid, [p(a,-w,top),p(b,-w,top),p(b,w,top),p(a,w,top)]);
  }
  function roof(u: number, size: number) {
    block(u, size + 4, 25, 59, 67, "#312747", ink, "#8190c8");
    block(u, size + 2, 23, 67, 71, cold ? "#7786b0" : "#b6c3f6", "#8a9cd7", cold ? "#93a6d3" : "#cedbff");
    const ridge: Point[] = [];
    for (let offset = -size; offset <= size; offset += 5) {
      const v = Math.round(12 + 5 * Math.sin(offset * .23) + 3 * Math.cos(offset));
      ridge.push(p(u + offset, v * side, 71), p(u + offset + 3, v * side, 71));
      if (offset % 3 === 0) {
        const drift = p(u + offset, 23 * side, 68);
        c.fillStyle = "#d8e3ff";
        c.fillRect(drift.x, drift.y, 4, 4);
      }
    }
    face(cold ? "#a8bae4" : "#fff8ed", [p(u-size,-20*side,71), ...ridge, p(u+size,-20*side,71)], 0);
  }
  function cab(u: number, size: number, count: number) {
    const lit = engine ? lighting.engineOn : !cold;
    block(u, size, 22, 15, 60, red, dark, ink);
    const pane = size * 2 / count;
    const v = side * 22;
    for (let i = 0; i < count; i++) {
      const left = u - size + i * pane + 5, right = left + pane - 9;
      face(lit ? "#ffb234" : "#111930", [p(left,v,31),p(right,v,31),p(right,v,53),p(left,v,53)]);
      face(lit ? "#fff0a1" : "#314268", [p(left+2,v,35),p(right-2,v,35),p(right-2,v,47),p(left+2,v,47)], 0);
      face(lit ? "#ae5033" : "#19223d", [p(left,v,45),p(right,v,45),p(right,v,47),p(left,v,47)], 0);
    }
    const end = u + size * front;
    face(lit ? gold : "#222b4c", [p(end,-10,30),p(end,10,30),p(end,10,51),p(end,-10,51)]);
    face(trim, [p(u-size,v,21),p(u+size,v,21),p(u+size,v,25),p(u-size,v,25)], 0);
    // Painted coach panels with brass corners, visible even in the moonlight.
    for (let i = 0; i < count; i++) {
      const a = u - size + i * pane + 5, b = a + pane - 10;
      face(dark, [p(a,v,18),p(b,v,18),p(b,v,28),p(a,v,28)], 1.4, trim);
      const badge = (a + b) / 2;
      face(trim, [p(badge-4,v,23),p(badge,v,26),p(badge+4,v,23),p(badge,v,20)], 0);
    }
    roof(u, size);
  }
  function boiler() {
    block(19, 40, 17, 19, 49, "#292540", "#151731", "#464773");
    const v = side * 17;
    face("#58547b", [p(-12,v,41),p(46,v,41),p(46,v,45),p(-12,v,45)], 0);
    for (const offset of [-13, 46]) block(offset, 2, 18, 19, 50, trim, trim, cold ? "#acb6d5" : "#ffdf8d");
    block(7, 7, 8, 49, 59, trim, dark, trim);
    // Pressure dome, boiler bands and the small bell behind the chimney.
    block(7, 5, 6, 59, 62, trim, dark, cold ? "#a29bb6" : "#fff2a4");
    block(22, 2, 18, 19, 50, trim, trim, cold ? "#acb6d5" : "#ffdf8d");
    block(23, 6, 6, 51, 55, trim, dark, trim);
    block(23, 4, 4, 55, 61, trim, dark, trim);
    block(39, 8, 9, 49, 75, ink, "#3a2b44", ink);
    block(39, 13, 12, 72, 79, "#ab3a31", dark, trim);
    block(39, 10, 9, 79, 80, trim, dark, ink);
    if (!lighting.engineOn) {
      block(39, 11, 10, 80, 84, "#7687b4", "#586994", "#bacbea");
      block(31, 3, 9, 78, 82, "#8799c3", "#667399", "#b8cff0");
    }
    const chimney = p(39, 0, 83);
    if (lighting.engineOn) steam(c, chimney.x, chimney.y, time, 1, wind);
    if (front > 0 || Math.abs(Math.sin(angle)) > .85) {
      const light = p(61, 0, 34);
      if (lighting.engineOn) glow(c, light.x, light.y, 44, "#ffac29");
      c.beginPath();
      c.arc(light.x, light.y, 10, 0, tau);
      c.fillStyle = lighting.engineOn ? "#fff5a0" : "#283456";
      c.fill();
      c.strokeStyle = cold ? "#786670" : "#c66a24";
      c.lineWidth = 4;
      c.stroke();
    }
  }

  block(0, length + 6, 12, 1, 7, ink, ink, ink);
  block(0, length, 24, 6, 17, dark, dark, cold ? "#7e4c60" : "#ed6641");
  const wheels = engine ? [-37, 6, 41] : [-26, 26];
  const spin = (angle - parked) * track.rx / 13;
  for (const u of wheels) {
    const center = p(u, side * 24, 9);
    const foreshortening = lighting.platform ? 1 : Math.max(.15, Math.abs(Math.sin(angle - spacing[index] / track.rx)));
    for (const [radius, color] of [[15, ink], [11, engine && !cold ? "#e84028" : "#555573"], [7, ink], [4, trim]] as const) {
      c.beginPath();
      c.ellipse(center.x, center.y, radius * foreshortening, radius, 0, 0, tau);
      c.fillStyle = color;
      c.fill();
    }
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = spin + i * tau / 8;
      c.moveTo(center.x, center.y);
      c.lineTo(center.x + 10 * Math.cos(a) * foreshortening, center.y + 10 * Math.sin(a));
    }
    c.strokeStyle = trim;
    c.lineWidth = 1.5;
    c.stroke();
  }
  if (engine) {
    const axle = (u: number, h: number) => p(u + Math.cos(spin) * 6, side * 25, h + Math.sin(spin) * 6);
    face(trim, [axle(-37,6),axle(41,6),axle(41,10),axle(-37,10)], 1);
    if (front > 0) cab(-41, 24, 2);
    boiler();
    if (front < 0) cab(-41, 24, 2);
  } else cab(0, 42, 3);
}

export const tripDuration = 14;
export function trainAngle(elapsed: number) {
  // Ease away from the platform and brake gently on the approach.
  const phase = Math.min(1, elapsed / tripDuration) * tau;
  return parked + phase - .76 * Math.sin(phase);
}

// Keep the walking position on the platform. The rider follows the same projection
// as the red carriage, with a short jump at each end of the trip.
export function passenger(elapsed: number, platform: Point, reducedMotion: boolean) {
  const angle = trainAngle(elapsed);
  const roof = carriage(angle, 1).project(0, 0, 72);
  const t = Math.min(1, elapsed / .62, (tripDuration - elapsed) / .62);
  const arc = reducedMotion ? 0 : 4 * t * (1 - t);
  const position = {
    x: platform.x + t * (roof.x - platform.x),
    y: platform.y + t * (roof.y - platform.y) - arc * 94
  };
  const heading = angle - spacing[1] / track.rx;
  const facing: Direction = Math.abs(Math.sin(heading)) > .55
    ? Math.sin(heading) > 0 ? "west" : "east"
    : Math.cos(heading) > 0 ? "south" : "north";
  return { position, facing, scale: 1 - t * .23 };
}

export function drawTrain(c: CanvasRenderingContext2D, angle: number, time: number, lighting: Lighting, wind = 0) {
  const train = spacing.map((_, index) => carriage(angle, index, lighting.platform));
  train.sort((a, b) => a.project().y - b.project().y);
  for (const { project } of train) {
    const position = project();
    const front = project(25);
    c.beginPath();
    c.ellipse(position.x + 5, position.y + 8, 64, 23, Math.atan2(front.y - position.y, front.x - position.x), 0, tau);
    c.fillStyle = "#1d17493d";
    c.fill();
  }
  c.lineJoin = "round";
  for (const car of train) drawCar(c, car, angle, time, lighting, wind);
}
