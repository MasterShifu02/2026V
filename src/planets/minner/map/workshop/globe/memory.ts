import type { Pen } from "../../../../../universe/travel/journey";
import { smooth, mix, glow, star, tau } from "../../../../../universe/travel/light";
import { layer, px, py, unit, rail, mid, R, rect, oval, particles, ember, shape } from "./art";
import { prepareCabin } from "./valley";
import { trainAngle, railway } from "./railway";
import { landscapes, passage, powerAt, lanterns, pathLamps, hubX, hubY, patch, localX, localY, originX, originY, timeAt, lightWorld, cottageLight, cottageThaw } from "./terrain";
import { room } from "../floor";

const start = 8, end = 40;
export const duration = 48;

export function createMemory(house: HTMLImageElement) {
  const lens = layer(640);
  const deck = house.parentElement?.querySelector<HTMLCanvasElement>("canvas.deck");
  const cabin = prepareCabin(house);
  const { world, valley, lamps } = landscapes();
  // Below the scale of a roof the windows merge into a single amber point.
  function lightDot(p: Pen, x: number, y: number, size: number, lit: number) {
    if (lit <= 0) return;
    p.save();
    p.globalAlpha = lit;
    glow(p, x, y, 13 * size, "#fa7515", .64);
    glow(p, x, y, 5.6 * size, "#ff9925", .98);
    p.fillStyle = "#ffd962";
    p.fillRect(x - 1.7 * size, y - 1.4 * size, 3.4 * size, 2.8 * size);
    p.fillStyle = "#fff9cd";
    p.fillRect(x - .93 * size, y - .93 * size, 1.86 * size, 1.86 * size);
    p.restore();
  }

  function lightsFromSpace(p: Pen, power: number, t: number) {
    if (power <= -.065) return;
    for (const { x, y, size, delay, phase } of lamps) {
      const amount = powerAt(power, Math.min(.992, delay));
      if (!amount) continue;
      lightDot(p, x, y, size, amount * (.94 + .06 * Math.sin(2 * t + phase)));
    }
    for (const { x, y, h, delay } of lanterns) {
      lightDot(p, localX(x), localY(y), h * .052, powerAt(power, delay));
    }
    lightDot(p, localX(px - 2), localY(py - 5), 1.08, powerAt(power, cottageLight));
    const a = trainAngle(t), speed = smooth(1.32, 1.98, t) * smooth(30.6, 29.3, t);
    lightDot(p, localX(rail.x + rail.w * Math.cos(a)), localY(rail.y + rail.h * Math.sin(a) - 3), 1.21, speed);
  }

  function drawSky(p: Pen, t: number) {
    const grad = p.createLinearGradient(0, -320, 0, 320);
    grad.addColorStop(0, "#143dba");
    grad.addColorStop(.19, "#192685");
    grad.addColorStop(.58, "#0a1558");
    grad.addColorStop(1, "#106dc3");
    p.fillStyle = grad;
    p.fillRect(-320, -320, 640, 640);
    glow(p, -224, -108, 214, "#b384ff", .52);
    glow(p, 136, -223, 217, "#3269ff", .41);
    glow(p, 0, 235, 268, "#42bbff", .4);
    for (let k = 0; k < particles.length; k++) {
      const s = particles[k], x = Math.round(s.x * 320), y = Math.round(s.y * 640 - 320);
      const energy = .45 + .26 * Math.sin(t * 1.8 + s.k);
      const side = Math.round(1 + s.r * 3);
      p.globalAlpha = energy;
      if (k % 8 === 0) {
        glow(p, x, y, 22, "#59c7ff", .9);
        rect(p, x - 2, y - 8, 4, 16, "#e8fbff");
        rect(p, x - 7, y - 2, 14, 4, "#e8fbff");
      }
      rect(p, x, y, side, side, k % 5 ? "#efffff" : "#5ef6ff");
    }
    p.globalAlpha = 1;
  }

  function memory(t: number, pull: number, returning: boolean, seconds: number, still: boolean) {
    const p = lens;
    const power = passage(t, 1.9, 7.35, 24.25, 30.7);
    const season = passage(t, 8.1, 13.95, 17.95, 23.6);
    const zoom = 320 / (43.8 * unit);
    const far = 320 * .41 / R;
    // Keep the first move down to the railway. Continue up beyond the valley.
    const distance = Math.max(0, (pull - .428) / .572);
    const scale = zoom * Math.pow(1.074 / zoom, pull) * Math.pow(far * patch / 1.074, distance);
    const globeScale = scale / patch;
    const align = smooth(.14, .68, pull);
    const widen = smooth(.64, 1, pull);
    const cx = mix(mix(px, rail.x, align), mid, widen);
    const cy = mix(mix(py - 21 * unit, 146, align), mid, widen);
    const approach = 1 - smooth(.09, .8, pull);
    const home = returning ? 1 - smooth(.43, .73, pull) : 1 - smooth(.43, .9, pull);
    p.save();
    p.translate(320, 320);
    drawSky(p, seconds);
    const radius = globeScale * R;
    p.translate((mid - cx) * scale + (mid - hubX) * globeScale * (1 - widen), (mid - cy) * scale + (mid - hubY) * globeScale * (1 - widen) - 22 * align);
    if (pull > .66) {
      const amp = smooth(.66, .95, pull);
      glow(p, 0, 0, radius * 1.46, "#1089ff", .79 * amp);
      if (align > .6) {
        p.save();
        p.globalAlpha = smooth(.76, 1, pull);
        p.rotate(-.31);
        p.strokeStyle = "#86e2ffb3";
        p.lineWidth = 1.45;
        p.beginPath();
        p.ellipse(0, 0, radius * 1.301, radius * .326, 0, 0, tau);
        p.stroke();
        const a = .71 + seconds * .062;
        const ax = radius * 1.301 * Math.cos(a), ay = radius * .326 * Math.sin(a);
        glow(p, ax, ay, 22, "#aaf6ff", .95);
        star(p, ax, ay, 10, "#e5ffff");
        p.restore();
      }
      glow(p, -.5 * radius, -.5 * radius, radius, "#6fe7ff", amp * .38);
    }
    p.scale(globeScale, globeScale);
    p.translate(-mid, -mid);
    if (pull > .37) {
      lightWorld(world, power, season, 0, 1);
      p.save();
      p.globalAlpha = smooth(.37, .465, pull);
      p.imageSmoothingEnabled = true;
      p.drawImage(world.target.canvas, 0, 0);
      p.restore();
    }
    lightWorld(valley, power, season, approach, pull);
    // At the first step back the snowbank under the cottage grows into the landscape.
    if (pull > .73) {
      const weight = smooth(.73, .99, pull);
      const shade = p.createRadialGradient(135, 119, R * .64, mid, mid, R);
      shade.addColorStop(0, "#16195000");
      shade.addColorStop(.74, "#1106532b");
      shade.addColorStop(.92, "#18177470");
      shade.addColorStop(1, "#4e99f025");
      p.globalAlpha = weight;
      oval(p, mid, mid, R, R, shade);
      p.beginPath();
      p.arc(mid, mid, R, -3.10, -.42);
      p.lineWidth = 1.15;
      p.strokeStyle = "#bcfbffdc";
      p.stroke();
      p.beginPath();
      p.arc(mid, mid, R, .1, 1.3);
      p.lineWidth = .85;
      p.strokeStyle = "#62d8ffcd";
      p.stroke();
      p.globalAlpha = 1;
    }
    p.save();
    p.translate(hubX, hubY);
    p.scale(patch, patch);
    p.translate(-mid, -mid);
    p.save();
    p.imageSmoothingEnabled = scale < 1;
    p.imageSmoothingQuality = scale < .55 ? "high" : "low";
    p.drawImage(valley.target.canvas, 0, 0);
    // The train lights the streets first. The distant villages take longer to wake.
    for (const { x, y, h, delay } of lanterns) {
      const amp = powerAt(power, delay);
      if (!amp) continue;
      const winter = 1 - smooth(-.016, .104, season - timeAt(x, y));
      const alive = amp * .62 * (.94 + .06 * Math.sin(x + seconds * 3));
      glow(p, x, y + 1, h * 1.24, "#ff831d", alive * (.16 + .47 * winter));
      ember(p, x, y, h * (.41 + .24 * winter), alive);
      p.save();
      p.globalAlpha = amp;
      p.fillStyle = "#ffed97";
      p.fillRect(x - h * .23, y - .8, h * .13, h * .16);
      p.fillRect(x + h * .17, y - .8, h * .13, h * .16);
      p.restore();
    }
    for (const { x, y, delay } of pathLamps) {
      const amp = powerAt(power, delay);
      if (amp <= 0) continue;
      const dusk = 1 - smooth(-.016, .1, season - timeAt(x, y));
      ember(p, x, y, 3.7 + dusk * 2.2, amp * (.32 + .29 * dusk));
    }
    railway(p, t, power, season);
    p.restore();
    cabin(p, powerAt(power, cottageLight), smooth(-.016, .104, season - cottageThaw), home);
    p.restore();
    lightsFromSpace(p, power, t);
    const first = smooth(1.2, 1.97, t) * smooth(3.05, 2.37, t);
    const last = smooth(29.1, 30.7, t);
    const gather = returning ? smooth(.84, .43, pull) : 0;
    const flutter = .94 + .06 * Math.cos(seconds * 5);
    ember(p, localX(originX), localY(originY), 17, first);
    ember(p, localX(mix(originX, px - 2.8, gather)), localY(mix(originY, py - 5, gather)), mix(17, 5 * patch, gather) / Math.max(1, globeScale * .98 * mix(1, patch, gather)), last * flutter * (1 - home));
    p.restore();
    // Snow moves in before any of the lanterns begin to fade.
    const storm = smooth(17.35, 18.95, t) * smooth(26.3, 23.5, t);
    if (!still && storm > 0) {
      p.save();
      p.translate(320, 298);
      p.beginPath();
      p.arc(0, 0, radius, 0, tau);
      p.clip();
      for (const flake of particles) {
        const fy = (flake.y + t * (.098 + .14 * flake.r)) % 1;
        const x = radius * (flake.x + .12 * Math.sin(1.1 * t + flake.k));
        const m = (.008 + .016 * flake.r) * radius;
        p.globalAlpha = storm * (.47 + .51 * flake.r);
        p.fillStyle = "#e9faff";
        p.fillRect(x, (2 * fy - 1) * radius, m, m);
      }
      p.restore();
    }
  }

  // Scale from the actual panned workshop position so the glass stays under the camera.
  return (c: Pen, foreground: HTMLCanvasElement, seconds: number, still: boolean) => {
    const { width: w, height: h } = c.canvas;
    const remaining = Math.min(seconds, duration - seconds);
    const focus = still ? 1 : smooth(.06, 2.35, remaining);
    const pull = still ? (remaining < 7 ? .428 : 1) :
      .428 * smooth(2.86, 5.57, remaining) + .572 * smooth(5.38, start, remaining);
    const reveal = smooth(2.48, 3.77, remaining);
    const goal = Math.min(w * .438, h * .338) / 43.8;
    let scaleRoom = goal, x = w / 2, y = h * .407;
    if (focus < 1) {
      const art = house.getBoundingClientRect(), view = c.canvas.getBoundingClientRect();
      const ratio = w / view.width, source = art.width * ratio / room.width;
      scaleRoom = source * Math.pow(goal / source, focus);
      x = mix((art.left - view.left) * ratio + 1097 * source, x, focus);
      y = mix((art.top - view.top) * ratio + 314 * source, y, focus);
    }

    const rad = 43.8 * scaleRoom;
    const t = Math.max(0, Math.min(end - start, seconds - start));
    c.save();
    c.fillStyle = "#000";
    c.fillRect(0, 0, w, h);
    c.translate(x, y);
    c.imageSmoothingEnabled = scaleRoom < 1;
    const frame = [-1097 * scaleRoom, -314 * scaleRoom, room.width * scaleRoom, room.height * scaleRoom] as const;
    c.drawImage(house, ...frame);
    if (focus < 1) {
      // Let Freia move out of frame with the furniture. Only the flake and
      // glow around the glass need to disappear early in the zoom.
      if (deck && focus < .6) {
        const bounds = deck.getBoundingClientRect(), art = house.getBoundingClientRect();
        const scale = room.width * scaleRoom / art.width;
        c.drawImage(deck, frame[0] + (bounds.left - art.left) * scale, frame[1] + (bounds.top - art.top) * scale,
          bounds.width * scale, bounds.height * scale);
      }
      c.save();
      c.beginPath();
      c.rect(-x, -y, w, h);
      c.moveTo(rad * 1.86, 0);
      c.arc(0, 0, rad * 1.86, 0, tau);
      c.clip("evenodd");
      c.globalAlpha = 1 - smooth(.76, 1, focus);
      c.drawImage(foreground, ...frame);
      c.restore();
      c.save();
      c.beginPath();
      c.arc(0, 0, rad * 1.86, 0, tau);
      c.clip();
      c.globalAlpha = 1 - smooth(0, .56, focus);
      c.drawImage(foreground, ...frame);
      c.restore();
    }
    if (focus > 0) {
      const shade = c.createRadialGradient(0, 0, rad * .95, 0, 0, rad * 2.49);
      shade.addColorStop(0, "#030a1d00");
      shade.addColorStop(.22, "#02091f70");
      shade.addColorStop(1, "#02081bef");
      c.globalAlpha = focus;
      c.fillStyle = shade;
      c.fillRect(-x, -y, w, h);
      c.globalAlpha = 1;
    }
    c.save();
    c.beginPath();
    c.arc(0, 0, rad, 0, tau);
    c.clip();
    c.beginPath();
    c.ellipse(0, -.27 * rad, 1.42 * rad, 1.0 * rad, 0, 0, tau);
    c.clip();
    if (reveal > 0) {
      memory(t, pull, seconds > end, still ? 0 : seconds, still);
      c.globalAlpha = reveal;
      c.imageSmoothingEnabled = true;
      c.drawImage(lens.canvas, -rad, -rad, rad * 2, rad * 2);
      if (still) {
        c.globalAlpha = 1 - smooth(0, .55, Math.abs(remaining - 7));
        c.fillStyle = "#0a1558";
        c.fillRect(-rad, -rad, 2 * rad, 2 * rad);
        c.globalAlpha = reveal;
      }
      const reflection = c.createRadialGradient(0, -.07 * rad, .3 * rad, 0, 0, rad);
      reflection.addColorStop(0, "#2960b000");
      reflection.addColorStop(.66, "#388df30b");
      reflection.addColorStop(.88, "#34abff4f");
      reflection.addColorStop(1, "#5bdfffe6");
      c.fillStyle = reflection;
      c.fillRect(-rad, -rad, 2 * rad, 2 * rad);
      c.save();
      c.scale(scaleRoom, scaleRoom);
      c.translate(-50, -49);
      c.imageSmoothingEnabled = false;
      c.globalAlpha = reveal * (1 - .42 * pull);
      c.translate(-4 * pull, -4 * pull);
      // Keep the highlight and reflections from the glass in the room.
      const flare = c.createRadialGradient(34, 23, 2, 34, 23, 14);
      flare.addColorStop(0, "#fffafa");
      flare.addColorStop(.38, "#ffeafa88");
      flare.addColorStop(1, "#ffcfff00");
      c.fillStyle = flare;
      c.fillRect(17, 5, 34, 34);
      shape(c, "M29 23H30V21H32V19H34V18H37V20H39V24H38V26H36V28H32V27H30V26H29Z", "#fffaff");
      rect(c, 36, 13, 2, 2, "#ceffff");
      rect(c, 38, 12, 1, 2, "#fff");
      rect(c, 19, 22, 2, 2, "#caffff");
      rect(c, 20, 20, 2, 3, "#fff");
      rect(c, 64, 13, 2, 2, "#afd9ff");
      rect(c, 66, 15, 1, 2, "#c7ecff");
      c.restore();
    }
    if (!still)
      for (const s of particles.slice(0, 43)) {
        const fy = ((s.y + seconds * (.036 + .054 * s.r)) % 1) * 2 - 1;
        const m = rad * (.006 + .026 * s.r);
        c.globalAlpha = (.46 + .24 * Math.cos(s.k + 2 * seconds)) * (1 - .68 * pull);
        c.fillStyle = "#f5ffff";
        c.fillRect(Math.round((s.x + .025 * Math.sin(seconds + s.k)) * rad), Math.round(fy * rad), m, m);
      }
    c.restore();
    c.restore();
  };
}
