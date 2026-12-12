import { useRef } from "react";
import type { TimedMessage } from "./timedMessage";
import { useStarfieldAnimation, type SkyRef } from "./useStarfieldAnimation";
import "./styles.css";

type StarfieldCanvasProps = {
  skyRef?: SkyRef;
  messages?: TimedMessage[];
  onSequenceComplete?: () => void;
};

const EMPTY_MESSAGES: TimedMessage[] = [];

export function StarfieldCanvas({ messages = EMPTY_MESSAGES, onSequenceComplete, skyRef }: StarfieldCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useStarfieldAnimation(canvasRef, messages, { onSequenceComplete, skyRef });

  return <canvas id="starfield" ref={canvasRef} />;
}
