import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { getSave, useGameSave } from "../shared/storage/gameSave";
import type { Planet } from "./planet";

type Track = NonNullable<Planet["soundtrack"]>;
type Interrupt = () => () => void;
export const SoundtrackContext = createContext<Interrupt>(() => () => {});

// The media element streams the track. Only volume automation goes through
// Web Audio, so a long track never needs to be decoded into a single buffer.
function createPlayer(track: Track) {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = "none";
  audio.src = track.path;
  let context: AudioContext | undefined;
  let gain: AudioParam | undefined;
  let fade = 0;
  let started = false;
  let fadeSeconds = .7;
  try {
    context = new AudioContext();
    const output = context.createGain();
    output.gain.value = 0;
    output.connect(context.destination);
    context.createMediaElementSource(audio).connect(output);
    gain = output.gain;
  } catch {
    // Without Web Audio use element volume only if the browser can lower it.
    void context?.close().catch(() => {});
    context = undefined;
    audio.volume = 0;
    if (audio.volume !== 0) return;
  }

  function silence() {
    cancelAnimationFrame(fade);
    if (context && gain) {
      gain.cancelScheduledValues(context.currentTime);
      gain.setValueAtTime(0, context.currentTime);
    } else {
      audio.volume = 0;
    }
  }

  // Start the fade when sound actually arrives, even on a slow connection.
  audio.onplaying = () => {
    if (audio.paused || started) return;
    started = true;
    const seconds = fadeSeconds;
    fadeSeconds = 3;
    if (context && gain) {
      const now = context.currentTime;
      gain.setValueAtTime(0, now);
      gain.linearRampToValueAtTime(track.volume, now + seconds);
    } else {
      const start = performance.now();
      const step = (now: number) => {
        const amount = Math.max(0, Math.min(1, (now - start) / (seconds * 1000)));
        audio.volume = amount * track.volume;
        if (amount < 1) fade = requestAnimationFrame(step);
      };
      fade = requestAnimationFrame(step);
    }
  };

  function pause() {
    started = false;
    silence();
    audio.pause();
  }

  function play() {
    if (audio.error) return;
    if (context && context.state !== "running") void context.resume().catch(() => {});
    if (!audio.paused) return;
    started = false;
    silence();
    // A direct link may need the next user gesture to unlock playback.
    void audio.play().catch(() => {});
  }

  function dispose() {
    audio.onplaying = null;
    pause();
    audio.removeAttribute("src");
    audio.load();
    void context?.close().catch(() => {});
  }

  return { play, pause, dispose };
}

// One owner spans the ticket, the journey and all the planet's rooms.
export function usePlanetMusic(track: Planet["soundtrack"]) {
  const { paused } = useGameSave().settings;
  const player = useRef<ReturnType<typeof createPlayer>>();
  const holds = useRef(0);

  const start = useCallback((next: Planet["soundtrack"]) => {
    if (!next || document.hidden || getSave().settings.paused || holds.current) return;
    player.current ??= createPlayer(next);
    player.current?.play();
  }, []);

  const interrupt = useCallback(() => {
    holds.current++;
    player.current?.pause();
    return () => {
      holds.current--;
      if (!holds.current && !document.hidden && !getSave().settings.paused) player.current?.play();
    };
  }, []);

  useLayoutEffect(() => {
    if (!track) return;
    return () => {
      player.current?.dispose();
      player.current = undefined;
    };
  }, [track]);

  useEffect(() => {
    if (!track) return;
    const sync = () => {
      if (document.hidden || paused) player.current?.pause();
      else if (player.current) start(track);
    };
    const unlock = () => start(track);
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("click", unlock, true);
    window.addEventListener("keydown", unlock, true);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("click", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
  }, [track, paused, start]);

  return { start, interrupt };
}

// Keep the soundtrack paused across buffering and record changes. A player
// leaving the scene must relinquish its hold even if no pause event arrives.
export function useForegroundAudio() {
  const interrupt = useContext(SoundtrackContext);
  return useCallback((audio: HTMLAudioElement) => {
    let release: (() => void) | undefined;
    const stop = () => {
      release?.();
      release = undefined;
    };
    const sync = () => {
      if (audio.paused || audio.ended || audio.error) stop();
      else release ??= interrupt();
    };
    const events = ["play", "pause", "ended", "error"];
    events.forEach(event => audio.addEventListener(event, sync));
    sync();
    return () => {
      events.forEach(event => audio.removeEventListener(event, sync));
      stop();
    };
  }, [interrupt]);
}
