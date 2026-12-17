import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { withBase } from "../../../shared/basePath";
import { getSave, useGameSave } from "../../../shared/storage/gameSave";

const playlists = {
  garden: ["glod.m4a", "stjernestov.m4a"],
  trail: ["nordlys.m4a"]
};

// Share the context unlocked by waking Freia. Gain is independent of footsteps,
// wind and the turntable, including on phones without per-element volume.
export function useOutdoorMusic(context: MutableRefObject<AudioContext | undefined>, area?: keyof typeof playlists) {
  const { paused } = useGameSave().settings;
  const [hidden, setHidden] = useState(document.hidden);
  const positions = useRef({ garden: { index: 0, offset: 0 }, trail: { index: 0, offset: 0 } });

  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    const audio = context.current;
    if (!area || !audio || paused || hidden) return;
    const tracks = playlists[area];
    const position = positions.current[area];
    const controller = new AbortController();
    const gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    let source: AudioBufferSourceNode | undefined;
    let started = 0;

    async function play(ctx: AudioContext) {
      try {
        const path = withBase("/audio/worlds/minner/" + tracks[position.index]);
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) return;
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        if (controller.signal.aborted) return;

        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = tracks.length === 1;
        source.connect(gain);
        started = ctx.currentTime;
        gain.gain.setValueAtTime(0, started);
        gain.gain.linearRampToValueAtTime(.07, started + 1.6);
        source.onended = () => {
          if (controller.signal.aborted) return;
          position.offset = 0;
          position.index = (position.index + 1) % tracks.length;
          source = undefined;
          void play(ctx);
        };
        source.start(started, position.offset);
      } catch {
        // Missing music or a cancelled load must not interrupt the walk.
      }
    }
    void play(audio);

    return () => {
      controller.abort();
      if (!source?.buffer) {
        gain.disconnect();
        return;
      }
      const now = audio.currentTime;
      position.offset = (position.offset + now - started) % source.buffer.duration;
      const fade = document.hidden || getSave().settings.paused ? 0 : .8;
      const level = gain.gain.value;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(level, now);
      gain.gain.linearRampToValueAtTime(0, now + fade);
      source.onended = () => gain.disconnect();
      source.stop(now + fade);
    };
  }, [area, context, paused, hidden]);
}
