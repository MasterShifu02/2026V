import { withBase } from "../../shared/basePath";

export const missionAudioConfig = {
  missingMessage: "Fant ikke felles oppdragsmusikk. Legg inn Vault-Throne.mp3.",
  volume: 0.44,
  path: withBase("/audio/worlds/adi-expedition/missions/Vault-Throne.mp3")
} as const;
