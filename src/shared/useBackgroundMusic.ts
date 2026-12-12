import { useCallback, useEffect, useRef, useState } from "react";

type MusicTrack = {
  path: string;
  volume: number;
  missingMessage: string;
  label?: string;
};

export function useBackgroundMusic({ path, volume, missingMessage, label = "Musikk" }: MusicTrack) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrame = useRef<number>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const play = useCallback(async (audio: HTMLAudioElement, automatic: boolean) => {
    try {
      await audio.play();
      if (audioRef.current !== audio) return;
      setIsPlaying(true);
      setNotice(`${label} spiller.`);
    } catch {
      if (audioRef.current !== audio) return;
      setIsPlaying(false);
      const action = automatic ? "Trykk pa musikk-knappen" : "Trykk igjen";
      const subject = label === "Musikk" ? (automatic ? "" : " musikken") : ` ${label}`;
      setNotice(audio.error ? missingMessage : `${action} for a starte${subject}.`);
    }
  }, [label, missingMessage]);

  useEffect(() => {
    const audio = new Audio(path);
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = volume;
    audioRef.current = audio;

    const onReady = () => void play(audio, true);
    const onError = () => {
      setIsPlaying(false);
      setNotice(missingMessage);
    };

    audio.addEventListener("canplay", onReady, { once: true });
    audio.addEventListener("error", onError);
    return () => {
      if (fadeFrame.current !== undefined) window.cancelAnimationFrame(fadeFrame.current);
      audio.removeEventListener("canplay", onReady);
      audio.removeEventListener("error", onError);
      audio.pause();
      audio.removeAttribute("src");
      audioRef.current = null;
    };
  }, [path, volume, play, missingMessage]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void play(audio, false);
    } else {
      audio.pause();
      setIsPlaying(false);
      setNotice(`${label} pauset.`);
    }
  }

  function fadeOut(durationMs: number) {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;

    const start = performance.now();
    const initialVolume = audio.volume;
    const fade = (now: number) => {
      const progress = Math.min(1, Math.max(0, now - start) / durationMs);
      audio.volume = initialVolume * (1 - progress);
      if (progress < 1) {
        fadeFrame.current = window.requestAnimationFrame(fade);
      } else {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = volume;
        setIsPlaying(false);
      }
    };
    fadeFrame.current = window.requestAnimationFrame(fade);
  }

  return { isPlaying, notice, toggle, fadeOut };
}
