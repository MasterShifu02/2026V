import { withBase } from "../shared/basePath";

export const universeAudioConfig = {
  missingMessage: "Fant ikke UniverseTheme.mp3.",
  path: withBase("/audio/worlds/../sky/universe.m4a"),
  volume: 0.44
} as const;
