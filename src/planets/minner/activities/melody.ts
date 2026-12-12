// A short original tune. Each note is a chime with two softer, faster-decaying overtones.
const notes = [
  74, 81, 85, 86, 0, 81, 78, 0, 76, 79, 83, 81, 0, 0, 0, 0,
  74, 81, 85, 86, 0, 90, 88, 0, 83, 85, 81, 78, 0, 76, 74
];

export function windUp(onEnd: () => void) {
  const audio = new AudioContext();
  const output = audio.createGain();
  output.connect(audio.destination);
  const start = audio.currentTime + .05;

  notes.forEach((note, i) => {
    if (!note) return;
    const at = start + i * .27;
    const hz = 440 * 2 ** ((note - 69) / 12);
    for (const [harmonic, volume, duration] of [[1, .085, 1.8], [2.01, .019, .7], [4.04, .006, .22]]) {
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      tone.frequency.value = hz * harmonic;
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(volume, at + .008);
      envelope.gain.exponentialRampToValueAtTime(.00001, at + duration);
      tone.connect(envelope).connect(output);
      if (i === notes.length - 1 && harmonic === 1) tone.onended = finish;
      tone.start(at);
      tone.stop(at + duration);
    }
  });

  let stopped = false;
  function finish() {
    if (stopped) return;
    stopped = true;
    void audio.close();
    onEnd();
  }
  void audio.resume().catch(finish);
  return () => {
    if (stopped) return;
    stopped = true;
    output.gain.setTargetAtTime(0, audio.currentTime, .012);
    window.setTimeout(() => void audio.close(), 65);
  };
}
