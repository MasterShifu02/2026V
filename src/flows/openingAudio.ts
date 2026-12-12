import { withBase } from "../shared/basePath";

export const openingAudioConfig = {
  missingMessage: "Fant ikke startsangen. Legg inn StartTheme.mp3.",
  path: withBase("/audio/worlds/../sky/intro.m4a"),
  volume: 0.46,
  warpWhooshPath: withBase("/audio/worlds/adi-expedition/opening/WarpWhoosh.wav"),
  warpWhooshVolume: 0.8
} as const;
