import { withBase } from "../../../shared/basePath";

export const campAudioConfig = {
  hitSoundPath: withBase("/audio/worlds/adi-expedition/camp/hit.mp3"),
  missSoundPath: withBase("/audio/worlds/adi-expedition/camp/miss.mp3"),
  missingMessage: "Fant ikke Camp-musikken. Legg inn Camp.mp3.",
  volume: 0.42,
  label: "Camp-musikk",
  path: withBase("/audio/worlds/adi-expedition/camp/Camp.mp3")
} as const;
