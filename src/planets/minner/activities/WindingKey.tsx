import { KeyBow } from "./KeyBow";
import { useRef, useState, type PointerEvent } from "react";
import { melodySeconds } from "./melody";

type WindingKeyProps = {
  phase: "idle" | "loading" | "playing";
  prepare: () => void;
  tick: () => void;
  play: () => void;
};

type Grip = {
  id: number;
  x: number;
  y: number;
  angle?: number;
  moved: boolean;
};

function angleAt(event: PointerEvent<HTMLButtonElement>) {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - left - width / 2;
  const y = event.clientY - top - height / 2;
  // Crossing the axle must not add half a turn.
  if (Math.hypot(x, y) < width * .1) return undefined;
  return Math.atan2(y, x);
}

// Screen y increases downwards. Unwrap the angle at the seam and let the
// ratchet hold its position when the hand turns back to get a new grip.
export function clockwiseStep(from: number, to: number) {
  const delta = to - from;
  return Math.max(0, Math.atan2(Math.sin(delta), Math.cos(delta)) * 180 / Math.PI);
}

export function WindingKey({ phase, prepare, tick, play }: WindingKeyProps) {
  const grip = useRef<Grip>();
  const degrees = useRef(0);
  const [turn, setTurn] = useState(0);

  function advance(amount: number) {
    const before = degrees.current;
    const after = Math.min(360, before + amount);
    if (after === before) return;
    if (Math.floor(after / 30) > Math.floor(before / 30)) tick();
    degrees.current = after;
    setTurn(after);
  }

  // Release the spring from a pointer-up or keyboard gesture, including on mobile.
  function release() {
    if (degrees.current < 355) return;
    degrees.current = 0;
    setTurn(0);
    play();
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, angle: angleAt(event), moved: false
    };
    prepare();
  }

  function rotate(event: PointerEvent<HTMLButtonElement>) {
    const hand = grip.current;
    if (!hand || hand.id !== event.pointerId) return;
    if (!hand.moved && Math.hypot(event.clientX - hand.x, event.clientY - hand.y) < 4) return;
    hand.moved = true;
    const angle = angleAt(event);
    if (angle !== undefined && hand.angle !== undefined) advance(clockwiseStep(hand.angle, angle));
    hand.angle = angle;
  }

  const dragged = useRef(false);
  const remaining = Math.ceil((355 - turn) / 90);
  return (
    <>
      <button type="button" className="winding-key" aria-label="Trekk opp spilledåsen"
        aria-describedby="winding-status" disabled={phase !== "idle"}
        onPointerDown={begin} onPointerMove={rotate}
        onPointerCancel={() => { grip.current = undefined; }}
        onPointerUp={event => {
          if (grip.current?.id !== event.pointerId) return;
          rotate(event);
          dragged.current = grip.current.moved;
          grip.current = undefined;
          if (dragged.current) release();
        }}
        onClick={event => {
          if (event.detail && dragged.current) return;
          prepare();
          advance(90);
          release();
        }}>
        <svg viewBox="0 0 144 144" aria-hidden>
          <circle cx="72" cy="72" r="62" stroke="#39170a" strokeWidth="10" fill="#3a1407" fillOpacity=".5" />
          <circle cx="72" cy="72" r="62" fill="none" stroke="#c2843d" pathLength="48" strokeDasharray=".24 .76" strokeWidth="6" />
          <circle className="winding-key__charge" cx="72" cy="72" r="62" pathLength="360"
            transform="rotate(-90 72 72)" stroke="#ffe391" strokeDasharray="360" strokeDashoffset={360 - turn}
            fill="none" strokeWidth="6" strokeLinecap="round" style={{ animationDuration: melodySeconds + "s" }} />
          {[0, 90, 180, 270].map((a, i) => (
            <path key={a} d="M72 3 78 10 72 17 66 10Z" transform={`rotate(${a} 72 72)`}
              stroke="#69330a" fill={turn >= (i || 4) * 90 || phase !== "idle" ? "#ffffcd" : "#f5b751"} />
          ))}
          <g className="winding-key__bow"
            style={{ transform: "rotate(" + turn + "deg)", animationDuration: melodySeconds + "s" }}>
            <KeyBow />
          </g>
        </svg>
      </button>
      <span id="winding-status" className="winding-key__status" role="status">
        {phase === "loading" ? "Laster melodien" : phase === "playing" ? "Melodien spiller"
          : remaining ? `${remaining} ${remaining === 1 ? "kvart omdreining" : "kvarte omdreininger"} igjen` : "Slipp nøkkelen"}
      </span>
    </>
  );
}
