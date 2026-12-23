import type { Sky } from "../../shared/starfield/useStarfieldAnimation";
import type { Planet } from "../../planets/planet";
import type { Score } from "./sound";

export type Pen = CanvasRenderingContext2D;
export type Point = { x: number; y: number };

// The first second belongs to the ticket. Each destination then draws its own sky.
export type Frame = {
  c: Pen;
  w: number;
  h: number;
  /** Seconds on the animation timeline, held at waitAt during a slow load. */
  time: number;
  /** Wall time in seconds. Weather can keep moving while the timeline waits. */
  elapsed: number;
  target: DOMRect | null;
  sky: Sky | null;
};

export type Journey = {
  path: string;
  duration: number;
  message?: string;
  /** Pause this far into the journey until the destination reports its first frame. */
  waitAt?: number;
  onWatched?: () => void;
  sound: (score: Score) => void;
  paint: (frame: Frame) => void;
};

export type Departure = { journey: Journey; planet: Planet; ticket: DOMRect; sky: Sky | null };
