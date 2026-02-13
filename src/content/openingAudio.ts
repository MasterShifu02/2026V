import { withBase } from "./basePath";

export const openingAudioConfig = {
  sharedPath: withBase("/audio/worlds/../sky/intro.m4a"),
  volume: 0.46,
  warpWhooshPath: withBase("/audio/worlds/adi-expedition/opening/WarpWhoosh.wav"),
  warpWhooshVolume: 0.8
} as const;
