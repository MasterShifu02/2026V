import { getSave } from "../../shared/storage/gameSave";
export type Score = {
  tone: (at: number, length: number, hz: number, endHz: number, peak: number, attack?: number) => void;
  air: (at: number, length: number, hz: number, endHz: number, peak: number, attack: number) => void;
  hush: (from: number, to: number) => void;
};

// A short score on its own audio graph. Never change the player's music preference.
export function playJourney(sound: (score: Score) => void, reduced: boolean) {
  let context: AudioContext | undefined;
  const stop = () => {
    if (context && context.state !== "closed") void context.close();
    context = undefined;
  };
  try {
    if (!window.AudioContext || getSave().settings.paused) return stop;
    const audio = (context = new AudioContext());
    if (audio.state === "suspended") void audio.resume().catch(stop);
    const now = audio.currentTime;
    const output = audio.createGain();
    output.connect(audio.destination);
    function hush(from: number, to: number) {
      const mix = output.gain;
      mix.setValueAtTime(1, now + from);
      mix.linearRampToValueAtTime(0.12, now + from + 0.22 * (to - from));
      mix.setValueAtTime(0.12, now + from + 0.66 * (to - from));
      mix.linearRampToValueAtTime(1, now + to);
    }
    function envelope(at: number, length: number, attack: number, peak: number) {
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0, now + at);
      gain.gain.linearRampToValueAtTime(peak, now + at + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
      gain.connect(output);
      return gain;
    }
    function tone(at: number, length: number, frequency: number, end: number, peak: number, attack = 0.012) {
      const wave = audio.createOscillator();
      wave.frequency.setValueAtTime(frequency, now + at);
      wave.frequency.exponentialRampToValueAtTime(end, now + at + length);
      wave.connect(envelope(at, length, attack, peak));
      wave.start(now + at);
      wave.stop(now + at + length);
    }
    const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    function air(at: number, length: number, pitch: number, to: number, peak: number, attack: number) {
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(pitch, now + at);
      filter.frequency.exponentialRampToValueAtTime(to, now + at + length);
      source.connect(filter).connect(envelope(at, length, attack, peak));
      source.start(now + at);
      source.stop(now + at + length);
    }
    tone(0.39, 0.13, 310, 73, 0.15, 0.004);
    air(0.39, 0.104, 4600, 640, 0.21, 0.003);
    tone(0.434, 0.32, 1568, 1568, 0.024);
    if (!reduced) sound({ tone, air, hush });
  } catch {
    stop();
  }
  return stop;
}

export function chimes({ tone, air }: Score) {
  air(0.97, 1, 265, 2750, 0.25, 0.3);
  tone(1.31, 0.74, 114, 34, 0.124, 0.065);
  tone(1.31, 0.74, 73, 30, 0.103, 0.073);
  [440, 659.26, 880, 1108.73].forEach((f, i) => tone(1.31 + 0.115 * i, 0.94, f, f, 0.048));
}
