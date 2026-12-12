import { useEffect, useRef } from "react";

type Sound = "paper" | "reveal" | "purr" | "wake";

export function useGiftSounds() {
  const context = useRef<AudioContext>();

  useEffect(() => () => {
    void context.current?.close();
    context.current = undefined;
  }, []);

  return (sound: Sound) => {
    try {
      if (!window.AudioContext || localStorage.getItem("ani_music_paused") === "true") return;
      const audio = context.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;

      if (sound === "paper" || sound === "purr") {
        const purr = sound === "purr";
        const duration = purr ? .85 : .24;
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
        filter.frequency.value = purr ? 115 : 3100;
        const gain = audio.createGain();
        gain.gain.value = purr ? .65 : .08;
        source.connect(filter).connect(gain).connect(audio.destination);
        source.start();
        return;
      }

      const notes = sound === "reveal" ? [659, 830, 988, 1318] : [659, 988];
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
  };
}
