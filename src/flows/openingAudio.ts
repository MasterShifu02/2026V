import { memories } from "../app/profile";
import { withBase } from "../shared/basePath";

export const openingAudioConfig = {
  missingMessage: "Kunne ikke spille musikken.",
  path: memories?.media.get("sky/intro.mp3") ?? withBase("/audio/sky/intro.m4a"),
  volume: 0.46,
  warpWhooshPath: withBase("/audio/worlds/adi-expedition/opening/WarpWhoosh.wav"),
  warpWhooshVolume: 0.8
} as const;
