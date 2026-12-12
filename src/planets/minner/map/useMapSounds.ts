import { getSave } from "../../../shared/storage/gameSave";
import { useCallback, useEffect, useRef } from "react";

type Sound = "paper" | "reveal" | "purr" | "wake" | "start" | "wheel" | "steam" | number;

export function useMapSounds() {
  const context = useRef<AudioContext>();

  useEffect(() => () => {
    void context.current?.close();
    context.current = undefined;
  }, []);

  return useCallback((sound: Sound) => {
    try {
      if (!window.AudioContext || getSave().settings.paused) return;
      const audio = context.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;

      if (sound === "start" || sound === "wheel") {
        const start = sound === "start";
        for (const offset of [0, .105]) {
          const tone = audio.createOscillator();
          const gain = audio.createGain();
          const at = now + offset;
          tone.frequency.setValueAtTime(start ? 330 : 148, at);
          tone.frequency.exponentialRampToValueAtTime(54, at + .09);
          gain.gain.setValueAtTime(0, at);
          gain.gain.linearRampToValueAtTime(start ? .052 : .024, at + .005);
          gain.gain.exponentialRampToValueAtTime(.0001, at + .155);
          tone.connect(gain).connect(audio.destination);
          tone.start(at);
          tone.stop(at + .16);
        }
        return;
      }

      if (sound === "paper" || sound === "purr" || sound === "steam") {
        const purr = sound === "purr";
        const steam = sound === "steam";
        const duration = purr ? .85 : steam ? .74 : .24;
        const noise = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const time = i / audio.sampleRate;
          const ripple = .6 + .4 * Math.cos(2 * Math.PI * time * (purr ? 24 : 8));
          samples[i] = (Math.random() - .5) * Math.sin(Math.PI * time / duration) * ripple;
        }
        const source = audio.createBufferSource();
        source.buffer = noise;
        const filter = audio.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = purr ? 115 : steam ? 1050 : 3100;
        const gain = audio.createGain();
        gain.gain.value = purr ? .65 : steam ? .055 : .08;
        source.connect(filter).connect(gain).connect(audio.destination);
        source.start();
        return;
      }

      const notes = typeof sound === "number" ? [sound] : sound === "reveal" ? [659, 830, 988, 1318] : [659, 988];
      notes.forEach((frequency, i) => {
        const tone = audio.createOscillator();
        tone.frequency.value = frequency;
        const gain = audio.createGain();
        const at = now + i * .105;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(.034, at + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, at + .88);
        tone.connect(gain).connect(audio.destination);
        tone.start(at);
        tone.stop(at + .9);
      });
    } catch {
      // A locked audio context must never block the next tap.
    }
  }, []);
}
