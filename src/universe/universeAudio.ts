import { withBase } from "../shared/basePath";

export const universeAudioConfig = {
  missingMessage: "Fant ikke UniverseTheme.mp3.",
  path: withBase("/audio/worlds/adi-expedition/tomt-univers/UniverseTheme.mp3"),
  volume: 0.44
} as const;
