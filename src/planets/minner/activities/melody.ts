// A short original tune. Each note is a chime with two softer, faster-decaying overtones.
const notes = [
  74, 81, 85, 86, 0, 81, 78, 0, 76, 79, 83, 81, 0, 0, 0, 0,
  74, 81, 85, 86, 0, 90, 88, 0, 83, 85, 81, 78, 0, 76, 74
];

const frequency = (note: number) => 440 * 2 ** ((note - 69) / 12);
export const firstNoteHz = frequency(notes[0]);
export const chimePartials = [[1, .085, 1.8], [2.01, .019, .7], [4.04, .006, .22]] as const;

const interval = .27;
export const phraseSeconds = 16 * interval;
export const melodySeconds = (notes.length - 1) * interval + 1.85;

// One short-lived audio graph per winding. The background music has its own
// transport and pause preference, neither of which the box should touch.
export function createClockwork() {
  const audio = new AudioContext();
  const output = audio.createGain();
  output.connect(audio.destination);
  let closed = false;

  function close() {
    if (closed) return;
    closed = true;
    output.gain.setTargetAtTime(0, audio.currentTime, .012);
    window.setTimeout(() => void audio.close(), 65);
  }

  function tick() {
    if (audio.state !== "running") return;
    const at = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(1750, at);
    tone.frequency.exponentialRampToValueAtTime(490, at + .025);
    gain.gain.setValueAtTime(.047, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + .038);
    tone.connect(gain).connect(output);
    tone.start(at);
    tone.stop(at + .04);
  }

  async function play(onEnd: () => void) {
    await audio.resume();
    if (closed) return;
    scheduleNotes(audio, output, () => {
      if (closed) return;
      close();
      onEnd();
    });
  }

  return { tick, play, close };
}

function scheduleNotes(audio: AudioContext, output: GainNode, onEnd: () => void) {
  const start = audio.currentTime + .05;

  notes.forEach((note, i) => {
    if (!note) return;
    const at = start + i * interval;
    const hz = frequency(note);
    for (const [harmonic, volume, duration] of chimePartials) {
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      tone.frequency.value = hz * harmonic;
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(volume, at + .008);
      envelope.gain.exponentialRampToValueAtTime(.00001, at + duration);
      tone.connect(envelope).connect(output);
      if (i === notes.length - 1 && harmonic === 1) tone.onended = onEnd;
      tone.start(at);
      tone.stop(at + duration);
    }
  });
}
