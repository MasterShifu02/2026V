import { getSave, updateSave, useGameSave } from "./storage/gameSave";
import { useCallback, useEffect, useRef, useState } from "react";

type MusicTrack = {
  path: string;
  volume: number;
  missingMessage: string;
  label?: string;
  onEnded?: () => void;
};

// Only the player's explicit choice should change this, never a scene transition.
function pausedByPlayer() {
  return getSave().settings.paused;
}

export function useBackgroundMusic({ path, volume, missingMessage, label = "Musikk", onEnded }: MusicTrack) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrame = useRef<number>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { paused } = useGameSave().settings;

  // A pause in another tab should also silence an already playing track.
  useEffect(() => {
    if (!paused || !audioRef.current || audioRef.current.paused) return;
    audioRef.current.pause();
    setIsPlaying(false);
    setNotice(`${label} pauset.`);
  }, [paused, label]);

  const play = useCallback(async (audio: HTMLAudioElement, automatic: boolean) => {
    try {
      await audio.play();
      if (audioRef.current !== audio || audio.paused) return;
      setIsPlaying(true);
      setNotice(`${label} spiller.`);
    } catch {
      if (audioRef.current !== audio || pausedByPlayer()) return;
      setIsPlaying(false);
      const action = automatic ? "Trykk pa musikk-knappen" : "Trykk igjen";
      const subject = label === "Musikk" ? (automatic ? "" : " musikken") : ` ${label}`;
      setNotice(audio.error ? missingMessage : `${action} for a starte${subject}.`);
    }
  }, [label, missingMessage]);

  useEffect(() => {
    const paused = pausedByPlayer();
    const positionKey = path.startsWith("blob:") ? null : `ani_music_position:${path}`;
    const audio = new Audio();
    audio.preload = paused ? "none" : "auto";
    audio.loop = !onEnded;
    audio.volume = volume;
    audioRef.current = audio;
    setIsPlaying(false);
    setNotice(paused ? `${label} pauset.` : null);

    const restorePosition = () => {
      if (!positionKey) return;
      try {
        const seconds = Number(sessionStorage.getItem(positionKey));
        if (seconds > 0 && seconds < audio.duration) audio.currentTime = seconds;
      } catch { /* Playback can start at zero. */ }
    };
    const savePosition = () => {
      if (!positionKey || audio.readyState < HTMLMediaElement.HAVE_METADATA) return;
      try { sessionStorage.setItem(positionKey, String(audio.ended ? 0 : audio.currentTime)); }
      catch { /* Playback position is optional. */ }
    };
    const onError = () => {
      setIsPlaying(false);
      setNotice(missingMessage);
    };

    audio.addEventListener("loadedmetadata", restorePosition, { once: true });
    audio.addEventListener("pause", savePosition);
    audio.addEventListener("error", onError);
    if (onEnded) audio.addEventListener("ended", onEnded);
    window.addEventListener("pagehide", savePosition);
    audio.src = path;
    if (!paused) void play(audio, true);

    return () => {
      if (fadeFrame.current !== undefined) window.cancelAnimationFrame(fadeFrame.current);
      savePosition();
      window.removeEventListener("pagehide", savePosition);
      audio.removeEventListener("loadedmetadata", restorePosition);
      audio.removeEventListener("pause", savePosition);
      audio.removeEventListener("error", onError);
      if (onEnded) audio.removeEventListener("ended", onEnded);
      audio.pause();
      audio.removeAttribute("src");
      audioRef.current = null;
    };
  }, [path, volume, play, missingMessage, label, onEnded]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      updateSave({ settings: { paused: false } });
      void play(audio, false);
    } else {
      updateSave({ settings: { paused: true } });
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
        audio.volume = volume;
        setIsPlaying(false);
      }
    };
    fadeFrame.current = window.requestAnimationFrame(fade);
  }

  return { isPlaying, notice, toggle, fadeOut };
}
