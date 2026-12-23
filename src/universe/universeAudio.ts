import { memories } from "../app/profile";
import { withBase } from "../shared/basePath";

export const universeAudioConfig = {
  missingMessage: "Kunne ikke spille musikken.",
  path: memories?.media.get("sky/universe.mp3") ?? withBase("/audio/sky/universe.m4a"),
  volume: 0.44
} as const;
