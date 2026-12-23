import { getSave, useGameSave } from "../../../shared/storage/gameSave";
import { useCallback, useEffect, useRef } from "react";
import { playForestSound } from "./forest/sounds";
import type { ForestSound } from "./forest/forestPass";

type Sound = ForestSound | "paddle" | "crunch" | "stopWind" | "snow" | "packSnow" | "wind" | "gust" | "paper" | "reveal" | "purr" | "wake" | "start" | "wheel" | "steam" | "lock" | number;

export function useMapSounds() {
  const context = useRef<AudioContext>();

  const { paused } = useGameSave().settings;
  const breeze = useRef<AudioBufferSourceNode>();
  const forest = useRef<AudioBufferSourceNode>();
  useEffect(() => {
    if (paused) {
      breeze.current?.stop();
      forest.current?.stop();
    }
  }, [paused]);

  useEffect(() => () => {
    void context.current?.close();
    context.current = undefined;
  }, [context]);

  return useCallback((sound: Sound) => {
    try {
      if (sound === "stopWind") {
        breeze.current?.stop();
        breeze.current = undefined;
        forest.current?.stop();
        forest.current = undefined;
        return;
      }
      if (!window.AudioContext || getSave().settings.paused) return;
      const audio = context.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;

      if (sound === "snap" || sound === "creak" || sound === "hollow" || sound === "skid") {
        forest.current = playForestSound(audio, sound);
        return;
      }

      if (sound === "paddle") {
        const noise = audio.createBuffer(1, audio.sampleRate * .63, audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const t = i / samples.length;
          samples[i] = (Math.random() - .5) * Math.sin(Math.PI * t) * (1 - t) * (1 + .3 * Math.sin(37 * t));
        }
        const source = audio.createBufferSource();
        source.buffer = noise;
        const filter = audio.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1150 + Math.random() * 250, now);
        filter.frequency.exponentialRampToValueAtTime(270, now + .5);
        const gain = audio.createGain();
        gain.gain.value = .085;
        source.connect(filter).connect(gain).connect(audio.destination);
        source.start();
        return;
      }

      if (sound === "crunch") {
        // A short crack followed by two quieter, irregular nibbles.
        for (const offset of [0, .043, .095]) {
          const noise = audio.createBuffer(1, audio.sampleRate * .06, audio.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i = 0; i < samples.length; i++) {
            const t = i / samples.length;
            samples[i] = (Math.random() - .5) * Math.min(1, t * 65) * Math.exp(-5 * t);
          }
          const source = audio.createBufferSource();
          source.buffer = noise;
          const filter = audio.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.value = 1750 + Math.random() * 1600;
          const gain = audio.createGain();
          gain.gain.value = offset ? .08 : .19;
          source.connect(filter).connect(gain).connect(audio.destination);
          source.start(now + offset);
        }
        return;
      }

      if (sound === "lock") {
        // The latch catches twice, each time with a short metallic overtone.
        for (const offset of [0, .115]) {
          for (const [hz, volume, length] of [[240, .09, .09], [1580, .028, .052]]) {
            const tone = audio.createOscillator();
            const gain = audio.createGain();
            const at = now + offset;
            tone.type = "triangle";
            tone.frequency.setValueAtTime(offset ? hz * .8 : hz, at);
            tone.frequency.exponentialRampToValueAtTime(hz * .4, at + length);
            gain.gain.setValueAtTime(0, at);
            gain.gain.linearRampToValueAtTime(volume, at + .003);
            gain.gain.exponentialRampToValueAtTime(.0001, at + length);
            tone.connect(gain).connect(audio.destination);
            tone.start(at);
            tone.stop(at + length);
          }
        }
        return;
      }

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

      if (sound === "snow" || sound === "packSnow" || sound === "wind" || sound === "gust") {
        const gust = sound === "gust";
        const wind = sound === "wind" || gust;
        const packed = sound === "packSnow";
        const duration = gust ? 2.8 : wind ? 5.5 : packed ? .26 : .13;
        const noise = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const t = i / samples.length;
          const envelope = Math.sin(Math.PI * t);
          samples[i] = (Math.random() - .5) * envelope * (wind ? envelope : 1 - t);
        }
        const source = audio.createBufferSource();
        source.buffer = noise;
        const filter = audio.createBiquadFilter();
        filter.type = wind ? "lowpass" : "bandpass";
        filter.frequency.value = wind ? 320 : packed ? 610 : 980 + Math.random() * 320;
        if (gust) filter.frequency.linearRampToValueAtTime(920, now + 1.1);
        filter.frequency.linearRampToValueAtTime(wind ? 560 : packed ? 170 : 410, now + duration);
        const gain = audio.createGain();
        gain.gain.value = wind ? .09 : packed ? .22 : .13;
        source.connect(filter).connect(gain);
        if (gust) {
          breeze.current?.stop();
          const pan = audio.createStereoPanner();
          pan.pan.setValueAtTime(-.55, now);
          pan.pan.linearRampToValueAtTime(.55, now + duration);
          gain.connect(pan).connect(audio.destination);
        } else gain.connect(audio.destination);
        source.start();
        if (wind) breeze.current = source;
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
  }, [context]);
}
