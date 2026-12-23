import { useEffect, useRef } from "react";
import { dot, glow, random, star } from "../../../universe/travel/light";
import { drawTrain, trainAngle } from "../map/train";
import { timeline } from "./trips";

type Pen = CanvasRenderingContext2D;

// A painted mountain backdrop behind the same working miniature as on the map.
function mountainPass(c: Pen) {
  const rng = random(1896);
  const sky = c.createLinearGradient(0, 0, 0, 196);
  sky.addColorStop(0, "#091329");
  sky.addColorStop(0.45, "#263b62");
  sky.addColorStop(0.82, "#87768a");
  sky.addColorStop(1, "#f2af88");
  c.fillStyle = sky;
  c.fillRect(0, 0, 800, 240);
  for (let i = 0; i < 112; i++) {
    const x = rng() * 800,
      y = rng() * 145;
    c.globalAlpha = 0.28 + rng() * 0.68;
    if (i % 13 === 1) star(c, x, y, 4, "#ffe9ba");
    else dot(c, x, y, rng() * 1.35, "#d9e4fa");
  }
  c.globalAlpha = 1;
  glow(c, 636, 96, 76, "#ffdcb8", 0.52);
  dot(c, 636, 96, 25, "#ffe4af");
  for (let i = 0; i < 2; i++) {
    let y = 112 + i * 19;
    for (let x = 0; x < 800; x += 4) {
      const peak = 128 + i * 28 + Math.sin(x * 0.029 + i * 5) * 17 + Math.cos(x * 0.041) * 11;
      y += (peak - y) * 0.25 + (rng() - 0.5) * 7;
      c.fillStyle = i ? "#657594" : "#baafbc";
      c.fillRect(x, Math.round(y), 4, 100);
      c.fillStyle = i ? "#222f50" : "#455372";
      c.fillRect(x, Math.round(y + rng() * 11 + 5), 4, 100);
    }
  }
  for (let i = 0; i < 155; i++) {
    const x = Math.floor(rng() * 400) * 2;
    const height = 28 + rng() * (i > 125 ? 36 + 110 * Math.pow(Math.abs(x - 400) / 400, 6) : 44);
    const y = (i > 125 ? 216 : 182) - height;
    const color = i > 125 ? "#0b1631" : "#192749";
    c.fillStyle = color;
    c.fillRect(x - 2, y, 4, height);
    for (let j = 0; j < 5; j++) {
      const w = Math.round(height * (0.06 + j * 0.029));
      const top = y + height * j * 0.148;
      for (let k = 1; k < 6; k++) {
        const width = Math.round((w * k) / 5 + rng() * 2);
        c.fillStyle = k === 2 ? "#556986" : color;
        c.fillRect(x - width, Math.floor(top + k * height * 0.035), width * 2, Math.ceil(height * 0.036));
      }
    }
  }
  c.fillStyle = "#8293b5";
  c.fillRect(0, 210, 800, 30);
  for (let x = 0; x < 800; x += 4) {
    c.fillStyle = "#d2d8e8";
    c.fillRect(x, 209 + Math.round(Math.sin(x / 28) * 4 + 2 * rng()), 4, 18);
  }
  c.fillStyle = "#17203a";
  c.fillRect(0, 223, 800, 17);
  c.fillStyle = "#b38858";
  c.fillRect(0, 225, 800, 3);
  for (let x = 0; x < 800; x += 20) c.fillRect(x, 230, 9, 4);
}

export function ExpressScene({ count, powered }: { count: number; powered: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = count === timeline.length;
  useEffect(() => {
    const pen = ref.current!.getContext("2d");
    if (!pen) return;
    const sky = document.createElement("canvas");
    sky.width = 800;
    sky.height = 240;
    mountainPass(sky.getContext("2d")!);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rng = random(313);
    const flakes = Array.from({ length: 80 }, () => ({ x: rng() * 800, y: rng() * 240, size: 1 + rng() * 2 }));
    function paint(c: Pen, time: number) {
      c.drawImage(sky, 0, 0);
      c.save();
      c.translate(400, 221);
      c.scale(1.12, 1.12);
      c.translate(-670, -775);
      drawTrain(c, trainAngle(0), time, {
        platform: true,
        engineOn: ready || powered,
        warmth: ready || powered ? 1 : 0
      });
      c.restore();
      c.fillStyle = "#ffffffe0";
      for (const f of flakes) {
        c.fillRect(f.x + 8 * Math.sin(f.y + time), (f.y + time * 9 * f.size) % 240, f.size, f.size);
      }
    }
    paint(pen, 0);
    if (reduced) return;
    const timer = window.setInterval(() => paint(pen, performance.now() / 1000), 60);
    return () => window.clearInterval(timer);
  }, [ready, powered]);

  return (
    <header className="express-scene">
      <canvas ref={ref} width="800" height="240" aria-hidden />
      <div className="express-title">
        <h2 id="visit-title">Minneekspressen</h2>
      </div>
      <svg
        className="express-gauge"
        viewBox="-60 -60 120 120"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={timeline.length}
        aria-valuenow={count}
        aria-label={count + " av " + timeline.length + " postkort på plass"}
      >
        <circle r="56" fill="#412719" stroke="#cc9556" strokeWidth="3" />
        <circle r="49" fill="#eed3a5" stroke="#190f15" strokeWidth="4" />
        <path d="M-40 6A41 41 0 0 1 40 6" fill="none" stroke="#794728" strokeWidth="2" />
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + (i * 10 - 100) + ")"}
            d={i % 4 ? "M0-40V-36" : "M0-40V-31"}
            stroke={i > 16 ? "#a42b1b" : "#412719"}
            strokeWidth="2.5"
          />
        ))}
        <path
          className="express-needle"
          style={{ transform: "rotate(" + (-100 + (200 * count) / timeline.length) + "deg)" }}
          d="M-3 8 0-37 3 8Z"
          fill="#a62319"
        />
        <circle r="5.5" fill="#452217" />
        <text x="0" y="29" fill="#44251b" fontSize="21" fontWeight="bold" textAnchor="middle">
          {count} / {timeline.length}
        </text>
      </svg>
    </header>
  );
}
