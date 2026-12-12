import { useRef } from "react";
import type { TimedMessage } from "./timedMessage";
import { useStarfieldAnimation } from "./useStarfieldAnimation";
import "./styles.css";

type StarfieldCanvasProps = {
  messages?: TimedMessage[];
  onSequenceComplete?: () => void;
};

const EMPTY_MESSAGES: TimedMessage[] = [];

export function StarfieldCanvas({ messages = EMPTY_MESSAGES, onSequenceComplete }: StarfieldCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useStarfieldAnimation(canvasRef, messages, { onSequenceComplete });

  return <canvas id="starfield" ref={canvasRef} />;
}
