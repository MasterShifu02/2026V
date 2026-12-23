import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { SoundtrackContext } from "../../../usePlanetMusic";
import { memories } from "../../../../app/profile";
import { getSave, useGameSave } from "../../../../shared/storage/gameSave";
import { pauseWorkshopMusic } from "./pauseWorkshopMusic";

// Prepare on the original tap (iOS), then play when the animation reaches its cue.
export function useWorkshopVoice(record: HTMLAudioElement, file: string, fallbackMs: number) {
  const [active, setActive] = useState(false);
  // The canvas loop reads this immediately, before React updates the audio effect.
  const started = useRef<number>();
  const start = useCallback(() => {
    started.current ??= performance.now() / 1000;
    setActive(true);
  }, []);
  const stop = useCallback(() => {
    if (started.current === undefined) return;
    started.current = undefined;
    setActive(false);
  }, []);
  const interrupt = useContext(SoundtrackContext);
  const { paused } = useGameSave().settings;
  const context = useRef<AudioContext>();
  const clip = useRef<Promise<AudioBuffer | undefined>>();

  const prepare = useCallback(() => {
    const src = memories?.media.get("audio/" + file);
    if (!src || getSave().settings.paused || !window.AudioContext) return;
    try {
      const audio = context.current ??= new AudioContext();
      void audio.resume().catch(() => {});
      clip.current ??= fetch(src)
        .then(response => response.arrayBuffer())
        .then(data => audio.decodeAudioData(data))
        .catch(() => (clip.current = undefined));
    } catch {
      // The animation can continue silently.
    }
  }, [file]);

  useEffect(() => () => {
    void context.current?.close();
    context.current = undefined;
    clip.current = undefined;
  }, [file]);

  useEffect(() => {
    if (!active) return;
    const audio = context.current;
    let cancelled = false;
    let source: AudioBufferSourceNode | undefined;
    let resume: (() => void) | undefined;
    // Bound the wait if muted, offline or unable to decode.
    const fallback = window.setTimeout(stop, fallbackMs);
    const visibility = () => {
      if (!audio || !source) return;
      if (document.hidden) void audio.suspend().catch(() => {});
      else void audio.resume().catch(stop);
    };
    if (!paused && audio) {
      document.addEventListener("visibilitychange", visibility);
      void clip.current?.then(buffer => {
        if (cancelled || !buffer || audio.state !== "running") return;
        source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(audio.destination);
        source.onended = stop;
        source.start();
        window.clearTimeout(fallback);
        resume = pauseWorkshopMusic(record, interrupt);
        if (document.hidden) visibility();
      });
    }
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", visibility);
      window.clearTimeout(fallback);
      if (source) {
        source.onended = null;
        source.stop();
        source.disconnect();
      }
      resume?.();
    };
  }, [active, interrupt, record, paused, stop, fallbackMs]);

  return { active, started, start, stop, prepare };
}
