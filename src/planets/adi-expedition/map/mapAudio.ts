import { withBase } from "../../../shared/basePath";

export const mapAudioConfig = {
  missingMessage: "Fant ikke hovedside-musikken. Legg inn HovedTheme.mp3 og HovedTheme2.mp3.",
  tracks: [
    {
      title: "HovedTheme",
      path: withBase("/audio/worlds/adi-expedition/hovedside/HovedTheme.mp3")
    },
    {
      title: "HovedTheme2",
      path: withBase("/audio/worlds/adi-expedition/hovedside/HovedTheme2.mp3")
    }
  ],
  volume: 0.42
} as const;
