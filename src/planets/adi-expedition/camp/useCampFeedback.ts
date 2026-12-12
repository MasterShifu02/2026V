import { useEffect, useRef } from "react";
import { campAudioConfig } from "./campAudio";

export function useCampFeedback() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const hitAudioRef = useRef<HTMLAudioElement | null>(null);
  const missAudioRef = useRef<HTMLAudioElement | null>(null);

  const getAudioContext = (): AudioContext | null => {
    const AudioContextCtor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextCtor) {
      return null;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextCtor();
    }

    if (audioContextRef.current.state === "suspended") {
      void audioContextRef.current.resume();
    }

    return audioContextRef.current;
  };

  const playSyntheticFeedback = (tone: "hit" | "miss") => {
    const audioContext = getAudioContext();
    if (!audioContext) {
      return;
    }

    const now = audioContext.currentTime;

    if (tone === "miss") {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(160, now);
      oscillator.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.14);
      return;
    }

    const lowOscillator = audioContext.createOscillator();
    const highOscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    lowOscillator.type = "sine";
    highOscillator.type = "triangle";
    lowOscillator.frequency.setValueAtTime(520, now);
    highOscillator.frequency.setValueAtTime(780, now + 0.1);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    lowOscillator.connect(gain);
    highOscillator.connect(gain);
    gain.connect(audioContext.destination);

    lowOscillator.start(now);
    lowOscillator.stop(now + 0.18);
    highOscillator.start(now + 0.1);
    highOscillator.stop(now + 0.28);
  };

  useEffect(() => {
    hitAudioRef.current = new Audio(campAudioConfig.hitSoundPath);
    hitAudioRef.current.preload = "auto";
    missAudioRef.current = new Audio(campAudioConfig.missSoundPath);
    missAudioRef.current.preload = "auto";

    return () => {
      hitAudioRef.current?.pause();
      missAudioRef.current?.pause();
      hitAudioRef.current = null;
      missAudioRef.current = null;
      void audioContextRef.current?.close();
      audioContextRef.current = null;
    };
  }, []);

  return function playFeedbackSound(tone: "hit" | "miss") {
    const audio = tone === "hit" ? hitAudioRef.current : missAudioRef.current;
    if (!audio) {
      playSyntheticFeedback(tone);
      return;
    }

    audio.currentTime = 0;
    void audio.play().catch(() => {
      if (hitAudioRef.current) playSyntheticFeedback(tone);
    });
  };
}
