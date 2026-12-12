import { withBase } from "../../../shared/basePath";

export const valentineAudioConfig = {
  missingMessage: "Fant ikke valentins-musikken. Legg inn Theme.mp3.",
  volume: 0.55,
  path: withBase("/audio/worlds/adi-expedition/valentine/Theme.mp3")
} as const;
