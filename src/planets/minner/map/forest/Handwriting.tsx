// Single pen strokes, measured from a common baseline. Both messages can
// be written in the same hand, including on devices without a script font.
const pen: Record<string, [number, string]> = {
  " ": [6, ""],
  "'": [4, "M3 -16 Q3 -14 1 -12"],
  ".": [4, "M2 -.8 l.1 .4"],
  "?": [12, "M0 -12 C1 -19 13 -19 10 -12 C9 -9 4 -9 5 -5 M5 -1 l.2 .5"],
  "♡": [19, "M9 1 C5 -3 -4 -11 1 -14 Q5 -17 9 -10 C13 -19 22 -17 15 -7 Q12 -3 9 1 L6 -3"],
  a: [10, "M8 -8 C6 -13 -1 -7 1 -1 C3 2 7 -4 8 -9 Q7 4 11 -2"],
  b: [10, "M1 -5 C9 -20 1 -23 1 -8 L1 0 C4 -14 13 -10 7 -3 Q4 2 2 -1 Q7 0 11 -3"],
  c: [9, "M7 -7 C8 -15 -4 -5 2 -1 Q5 1 10 -3"],
  d: [11, "M8 -8 C5 -12 0 -7 1 -2 Q3 4 8 -6 C15 -24 8 -21 8 -9 Q7 4 12 -3"],
  e: [9, "M0 -4 C10 -4 7 -14 2 -8 C-2 -1 4 3 10 -3"],
  f: [8, "M0 -4 C12 -19 3 -23 2 -12 C1 -5 7 6 3 8 Q0 9 1 -4 L9 -5"],
  g: [10, "M8 -8 C6 -12 0 -8 1 -2 Q3 3 8 -8 C8 0 10 9 4 9 C-3 8 5 3 11 -2"],
  h: [11, "M1 -5 C10 -20 1 -22 1 -8 L1 0 Q5 -12 8 -9 C10 -7 6 4 12 -3"],
  i: [5, "M2 -9 Q0 4 6 -3 M2 -14 l.2 -.5"],
  k: [10, "M1 -5 C8 -19 2 -22 1 -9 L1 0 M1 -4 L8 -10 M4 -6 Q8 3 11 -2"],
  l: [6, "M1 -5 C9 -20 2 -22 1 -10 Q0 4 7 -3"],
  m: [16, "M1 -9 L1 0 Q7 -18 6.5 0 C11 -14 14 -11 13 -5 Q12 3 17 -3"],
  n: [11, "M1 -9 L1 0 C5 -12 10 -12 8 -5 Q7 4 12 -3"],
  o: [10, "M8 -7 C7 -12 0 -9 1 -3 C2 3 8 0 8 -7 Q7 -10 6 -8 Q6 -5 11 -6"],
  r: [8, "M0 -3 Q5 -11 2 -10 Q1 -7 7 -9 C3 -3 5 2 9 -2"],
  s: [9, "M0 -4 L5 -10 C3 -7 12 -1 4 0 Q1 0 1 -2 Q5 1 10 -3"],
  t: [7, "M3 -15 Q-1 6 8 -3 M0 -9 L7 -10"],
  u: [11, "M1 -9 Q-1 9 8 -8 Q6 4 12 -3"],
  w: [15, "M0 -9 Q1 8 6 -7 C7 10 16 -8 12 -9 Q10 -5 16 -6"],
  y: [10, "M1 -9 Q-1 8 8 -9 C8 -1 10 9 4 9 C-3 8 5 3 11 -2"],
  I: [10, "M0 -15 L10 -16 M5 -16 L4 0 M0 0 L9 -1"],
  B: [14, "M2 -14 L2 0 M0 -14 C11 -20 17 -11 4 -9 C17 -11 15 1 1 0"],
  S: [13, "M11 -13 C14 -20 0 -16 2 -11 C3 -8 14 -7 11 -3 Q9 2 0 -1"],
  P: [13, "M2 -14 L2 0 M0 -14 C14 -21 17 -7 3 -8"],
  A: [14, "M0 0 L6 -16 Q7 -18 8 -14 L12 0 M2 -6 L12 -7"],
  R: [14, "M2 -14 L2 0 M0 -14 C14 -21 17 -7 3 -8 L13 0"]
};

type Props = { text: string } & (
  | { engraved: true; delay?: never; duration?: never }
  | { engraved?: false; delay: number; duration: number }
);

export function Handwriting({ text, delay, duration, engraved }: Props) {
  let width = 0;
  const letters = Array.from(text, (char, index) => {
    const [advance, path] = pen[char];
    const x = width;
    width += advance;
    return { path, x, advance, y: .47 * Math.sin(2.3 * index) };
  });

  return (
    <svg viewBox={`-3 -21 ${width + 10} 32`} aria-hidden className="hike-script">
      <g transform="skewX(-12)" fill="none" stroke="currentColor" strokeWidth={engraved ? 1.24 : 1.32}
        strokeLinecap="round" strokeLinejoin="round">
        {letters.map(({ x, y, advance, path }) => path && (
          <path key={x} transform={`translate(${x} ${y})`} d={path} pathLength={1}
            style={engraved ? undefined : {
              animationDelay: delay + duration * x / width + "s",
              animationDuration: duration * advance / width + "s"
            }} />
        ))}
      </g>
    </svg>
  );
}
