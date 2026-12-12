import { siteConfig } from "../../../app/siteConfig";
import type { Pen, Point } from "../../../universe/travel/journey";
import { dot, glow, line, mix, smooth, star, tau } from "../../../universe/travel/light";
import type { Projection } from "./railway";

type Paint = string | CanvasGradient;
const ink = "#09080f",
  brass = "#c78646",
  ivory = "#fff6bb";

// Shared by sleepers, axles and coupling rods. Distance in world units.
export function railDistance(t: number) {
  const fast = Math.max(0, t - 3.68);
  return 4.2 * t + 4.8 * (fast ** 2 - Math.max(0, fast - 1.8) ** 2);
}

export function drawExpress(c: Pen, p: Projection, s: number, time: number, inside: boolean) {
  const edge = Math.max(0.65, s * 0.034);
  c.lineJoin = "round";
  c.lineCap = "round";

  function face(points: Point[], color: Paint, stroke: Paint = ink, weight = edge) {
    c.beginPath();
    for (const q of points) c.lineTo(q.x, q.y);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    if (weight > 0) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke();
    }
  }

  function shade(a: Point, b: Point, ...tones: string[]) {
    const fill = c.createLinearGradient(a.x, a.y, b.x, b.y);
    tones.forEach((tone, i) => fill.addColorStop(i / (tones.length - 1), tone));
    return fill;
  }

  function block(a: number, b: number, v: number, z: number, top: number, wall: Paint, end: Paint, lid: Paint) {
    const u = inside ? a : b;
    face([p(u, v, z), p(u, -v, z), p(u, -v, top), p(u, v, top)], end);
    face([p(a, v, z), p(b, v, z), p(b, v, top), p(a, v, top)], wall);
    if (p(a, -v, top).y < p(a, v, top).y) {
      face([p(a, -v, top), p(b, -v, top), p(b, v, top), p(a, v, top)], lid);
    }
  }

  // A circle in one of the three principal planes of the carriage.
  function disk(
    u: number,
    v: number,
    z: number,
    r: number,
    axis: "wheel" | "end" | "top",
    color: Paint,
    stroke: Paint = ink,
    width = edge
  ) {
    const points = [];
    for (let i = 0; i < 32; i++) {
      const a = Math.cos((i * tau) / 32) * r,
        b = Math.sin((i * tau) / 32) * r;
      points.push(
        axis === "wheel" ? p(u + a, v, z + b) : axis === "end" ? p(u, v + a, z + b) : p(u + a, v + b, z)
      );
    }
    face(points, color, stroke, width);
  }

  function wheels(centers: number[], r: number) {
    const spin = -railDistance(time) / r;
    const bearings = [];
    for (const u of centers) {
      disk(u, 1.13, r, r, "wheel", "#10101a", "#0c0b20", edge * 1.4);
      disk(u, 1.16, r, r * 0.85, "wheel", "#241633", "#924639", edge);
      for (let i = 0; i < 10; i++) {
        const angle = spin + (i * tau) / 10;
        line(
          c,
          p(u, 1.17, r),
          p(u + Math.cos(angle) * r * 0.81, 1.17, r + Math.sin(angle) * r * 0.81),
          "#77292b",
          edge * 1.48
        );
      }
      disk(u, 1.2, r, r * 0.24, "wheel", brass);
      bearings.push(p(u + Math.cos(spin) * r * 0.46, 1.25, r + Math.sin(spin) * r * 0.46));
    }
    line(c, bearings[0], bearings[bearings.length - 1], ink, edge * 4.5);
    line(c, bearings[0], bearings[bearings.length - 1], "#cb874d", edge * 2.7);
    for (const q of bearings) dot(c, q.x, q.y, edge * 1.22, ivory);
  }

  function roof(a: number, b: number) {
    block(a - 0.24, b + 0.24, 1.67, 3.98, 4.23, "#172541", "#191730", "#435077");
    line(c, p(a - 0.24, 1.7, 4.04), p(b + 0.24, 1.7, 4.04), brass, edge);
    block(a - 0.14, b + 0.14, 1.58, 4.23, 4.36, "#3b4458", "#475988", "#687689");
    block(a + 0.15, b - 0.15, 1.26, 4.36, 4.53, "#48557a", "#4f618b", "#536179");
    const snow: Point[] = [p(a, -1.4, 4.56), p(b, -1.4, 4.56)];
    for (let i = b; i > a; i -= 0.145) {
      const drift = 0.87 + 0.34 * Math.sin(i * 2.8) + 0.19 * Math.cos(i * 5);
      snow.push(p(i, drift, 4.56 + 0.035 * Math.sin(i * 6)));
    }
    if (p(a, -1, 4.6).y < p(a, 1, 4.6).y) face(snow, "#9cabbe", "#7688a4", edge * 0.5);
    for (let i = a + 0.49; i < b - 0.1; i += 0.48) {
      const q = p(i, 1.68, 4.16);
      dot(c, q.x, q.y, edge * 0.6, brass);
    }
  }

  function windowPane(u: number, wide: number, priority = false) {
    const glass = (pad: number) => {
      const w = wide + pad;
      const outline = [p(u - w, 1.51, 2.04 - pad), p(u + w, 1.51, 2.04 - pad)];
      for (let i = 0; i <= 18; i++) {
        const a = (Math.PI * i) / 18;
        outline.push(p(u + Math.cos(a) * w, 1.51, 3.28 + Math.sin(a) * (0.48 + pad)));
      }
      return outline;
    };
    const rim = shade(p(u, 1.51, 3.9), p(u, 1.51, 1.97), ivory, "#c3702b", "#ffdc90", "#a94a22");
    face(glass(0.115), rim, "#54192a", edge);
    const middle = p(u, 1.51, 2.83);
    const flutter = Math.sin(4.2 * time + u * 9) + 0.43 * Math.sin(10 * time + u * 2);
    const pane = shade(
      p(u, 1.51, 3.82),
      p(u, 1.51, 2),
      "#b34117",
      "#ffa640",
      priority ? "#fff8c9" : "hsl(40 100% " + (73 + flutter * 6) + "%)",
      "#da6821"
    );
    face(glass(0), pane, "#51212a", edge * 1.3);
    c.save();
    c.clip();
    for (const side of [-1, 1]) {
      const x = u + side * wide;
      face(
        [
          p(x, 1.51, 3.88),
          p(x - side * wide * 0.53, 1.51, 3.82),
          p(x - side * wide * 0.14, 1.51, 2.55),
          p(x - side * wide * 0.32, 1.51, 2),
          p(x, 1.51, 2)
        ],
        "#601c1bbb",
        "#652124",
        edge * 0.5
      );
    }
    if (!priority) {
      line(c, p(u, 1.52, 2), p(u, 1.52, 3.78), "#7d3529", edge * 1.3);
      line(c, p(u - wide, 1.52, 3.24), p(u + wide, 1.52, 3.24), "#7d3529", edge);
    } else {
      const reflection = smooth(5.48, 5.93, time);
      c.globalAlpha *= reflection;
      dot(c, middle.x, middle.y, s * 2, "#111113");
      for (let i = 0; i < 56; i++) {
        const x = middle.x + s * (((i * 2.373 + time * 0.33) % 2) - 1),
          y = middle.y + s * (((i * 0.49) % 2) - 1);
        dot(c, x, y, 1 + (i % 3), "#e5e0cd");
      }
      const ray = middle.x + s * (reflection * 4 - 2);
      face(
        [
          { x: ray - s * 0.5, y: middle.y - s },
          { x: ray + s * 0.7, y: middle.y - s },
          { x: ray, y: middle.y + s },
          { x: ray - s * 1.1, y: middle.y + s }
        ],
        "#aa997633",
        ink,
        0
      );
    }
    c.restore();
    line(c, p(u - wide - 0.09, 1.54, 1.96), p(u + wide + 0.09, 1.54, 1.96), "#ecb657", edge * 1.3);
    if (priority) {
      c.save();
      c.globalAlpha *= smooth(5.85, 5.47, time);
      const x = middle.x,
        y = middle.y - 0.03 * s;
      glow(c, x, y, 0.68 * s, "#fffbd2", 0.84);
      star(c, x, y, 0.31 * s, "#fffce2");
      c.restore();
    }
    glow(
      c,
      middle.x,
      middle.y,
      s * (priority ? 1.9 : 1.2),
      "#ffbc4e",
      (0.32 + 0.07 * flutter) * smooth(5.95, 5.45, time)
    );
  }

  function carriage(center: number, green: boolean) {
    const a = center - 4.35,
      b = center + 4.35;
    const paint = shade(
      p(center, 1.5, 4),
      p(center, 1.5, 1.12),
      ...(green ? ["#08161b", "#154043", "#0f292b", "#091320"] : ["#340c13", "#6b1421", "#952920", "#350914"])
    );
    block(a - 0.55, b + 0.55, 1, 0.51, 1.1, ink, ink, "#51263d");
    wheels([a + 0.91, a + 2.04], 0.53);
    wheels([b - 2.04, b - 0.91], 0.53);
    block(a, b, 1.5, 1.09, 4.01, paint, green ? "#10283b" : "#521532", "#522037");
    for (const h of [1.21, 1.76, 1.85, 3.93]) line(c, p(a, 1.502, h), p(b, 1.502, h), brass, edge * 0.78);
    for (const d of [-3.33, -1.82, 0, 1.82, 3.33]) {
      const special = !green && d === 0;
      windowPane(center + d, special ? 0.91 : 0.548, special);
    }
    for (const side of [-1, 1]) {
      const a = center + side * 4.22;
      line(c, p(a, 1.51, 1.1), p(a, 1.51, 3.92), "#c98245", edge * 1.45);
      for (let i = 0; i < 9; i++) {
        const q = p(center + side * (0.87 + i * 0.376), 1.51, 1.49);
        star(c, q.x, q.y, edge * (i % 4 ? 1.4 : 3.6), i % 4 ? brass : ivory);
      }
    }
    if (!green) {
      const name = p(0, 1.51, 1.49);
      const r = s * 0.38;
      c.fillStyle = "#20213b";
      c.strokeStyle = brass;
      c.lineWidth = edge;
      c.beginPath();
      c.roundRect(name.x - r * 1.85, name.y - r * 0.77, r * 3.7, r * 1.54, r * 0.4);
      c.fill();
      c.stroke();
      c.fillStyle = ivory;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold " + r * 1.32 + "px Georgia,serif";
      c.fillText(siteConfig.seatNumber, name.x, name.y + r * 0.08);
    }
    roof(a, b);
  }

  function stack(u: number, bottom: number, height: number, r: number) {
    const lip = r * 1.44;
    const metal = shade(p(u - r, 0, bottom), p(u + r, 0, bottom), ink, "#68648c", "#292840", ink);
    const side = (z: number, h: number, a: number, b: number, color: Paint) => {
      const slope = inside ? -1.17 : 0.36 * smooth(5.8, 4.96, time);
      const at = (v: number, elevation: number) => p(u + v * Math.cos(slope), -v * Math.sin(slope), elevation);
      face([at(-a, z), at(a, z), at(b, h), at(-b, h)], color);
      disk(u, 0, h, b, "top", color);
    };
    side(bottom, height - 0.42, r, r * 0.84, metal);
    side(height - 0.44, height - 0.14, r * 0.84, lip, "#aa3832");
    side(height - 0.16, height, lip, lip, brass);
    disk(u, 0, height + 0.015, lip * 0.79, "top", ink);
  }

  function boiler() {
    const a = 7.88,
      b = 13.68;
    for (let i = 0; i < 18; i++) {
      const from = -Math.PI * 0.5 + (Math.PI * i) / 18;
      const to = from + Math.PI / 18;
      const at = (u: number, angle: number, r = 1.09) => p(u, r * Math.cos(angle), 2.46 + r * Math.sin(angle));
      const light = Math.exp(-((i - 12) ** 2) / 8);
      const col = "rgb(" + (11 + 42 * light) + "," + (13 + 45 * light) + "," + (21 + 62 * light) + ")";
      face([at(a, from), at(b, from), at(b, to), at(a, to)], col, col, 0.9);
      for (const u of [8.28, 9.88, 12.88, 13.48]) {
        const color = i > 13 ? ivory : i > 7 ? brass : "#ad5322";
        face([at(u, from), at(u + 0.14, from), at(u + 0.14, to), at(u, to)], color, color, 0.65);
      }
    }
    if (!inside) {
      disk(b, 0, 2.46, 1.12, "end", ink, brass, edge * 2);
      disk(b + 0.07, 0, 2.46, 0.86, "end", "#393047", "#876253");
    }
    line(c, p(a, 1.15, 2.24), p(b, 1.15, 2.24), brass, edge * 1.46);
    for (const u of [8.55, 10.25, 11.95, 13.22]) {
      const q = p(u, 1.15, 2.24);
      dot(c, q.x, q.y, edge * 1.3, ivory);
    }
    stack(12.48, 3.45, 5.09, 0.44);
    block(9.16, 9.89, 0.34, 3.45, 4.01, "#d68d30", "#b45223", ivory);
    const q = p(9.51, 0, 4.02);
    dot(c, q.x, q.y, s * 0.28, brass);
    if (inside) return;
    const lamp = p(13.96, 0, 2.5);
    const beam = shade(lamp, p(28, 0, 2.5), "#ffde92a3", "#ffd79000");
    for (let i = 0; i < 5; i++) {
      const h = 0.52 + i * 0.55;
      c.save();
      c.globalAlpha *= 0.4;
      face([lamp, p(28, 0, 2.5 + h), p(28, 0, 2.5 - h)], beam, ink, 0);
      c.restore();
    }
    dot(c, lamp.x, lamp.y, s * 0.59, ink);
    dot(c, lamp.x, lamp.y, s * 0.52, brass);
    glow(c, lamp.x, lamp.y, s * 3.2, "#ffb43d", 0.86);
    dot(c, lamp.x, lamp.y, s * 0.38, "#fffed5");
    star(c, lamp.x, lamp.y, s * 0.78, "#ffffff");
  }

  function cabin() {
    block(5.02, 8.06, 1.46, 1.14, 4.05, "#751e20", "#360d18", "#a04331");
    windowPane(5.85, 0.49);
    windowPane(7.22, 0.49);
    for (const z of [1.31, 1.77]) line(c, p(5.04, 1.51, z), p(8.06, 1.51, z), brass, edge);
    if (inside) {
      for (const v of [-0.66, 0.66]) {
        face(
          [p(5, v - 0.44, 2.16), p(5, v + 0.44, 2.16), p(5, v + 0.44, 3.62), p(5, v - 0.44, 3.62)],
          "#ffda80",
          brass,
          edge
        );
        line(c, p(5, v - 0.45, 3.12), p(5, v + 0.45, 3.12), "#882923", edge);
        const q = p(5, v, 2.85);
        glow(c, q.x, q.y, s * 1.75, "#ffc65d", 0.39);
      }
      for (const h of [1.35, 1.76, 3.92]) line(c, p(5, -1.4, h), p(5, 1.4, h), brass, edge * 0.84);
    }
    roof(4.99, 8.11);
  }

  function engine() {
    const chimney = p(12.48, 0, 5.07);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 28; i++) {
      const f = (i / 28 + time * 0.92) % 1;
      const x = chimney.x - s * (f * f * 13 + 0.36 * Math.sin(i) * f);
      const y = chimney.y - s * Math.sqrt(f) * mix(2.1, 4.4, (Math.sin(i) + 1) / 2);
      glow(c, x, y, s * (0.58 + f * 1.58), "#bec1ca", 0.17 * (1 - f) ** 1.2);
    }
    c.restore();
    block(4.7, 14.29, 1.18, 0.85, 1.34, "#841e31", "#52162e", "#e34a33");
    line(c, p(4.78, 1.2, 1.24), p(14.28, 1.2, 1.24), brass, edge * 1.7);
    wheels([6.15, 8.08, 10.01], 0.92);
    wheels([11.82, 13.18], 0.63);
    if (!inside) {
      for (let i = 0; i <= 8; i++) {
        const v = i * 0.28 - 1.12;
        const end = p(14.89 - Math.abs(v) * 0.28, v, 0.19);
        line(c, p(14.2, v, 0.96), end, ink, edge * 3.7);
        line(c, p(14.2, v, 0.96), end, "#e65336", edge * 1.83);
      }
      line(c, p(14.6, -1.12, 0.19), p(14.6, 1.12, 0.19), brass, edge * 1.46);
    }
    if (inside) {
      boiler();
      cabin();
    } else {
      cabin();
      boiler();
    }
  }

  if (inside) engine();
  else {
    if (time < 5.76) carriage(-9.6, true);
    carriage(0, false);
    if (time < 5.8) engine();
  }
}
