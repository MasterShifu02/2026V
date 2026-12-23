import { withBase } from "../../../shared/basePath";

// En siste dans: two four-bar phrases in 3/4, then the final notes ring out.
export const phraseSeconds = 4 * 3 * .502;
export const melodySeconds = 14.28;

// One short-lived audio graph per winding. The background music has its own
// transport and pause preference, neither of which the box should touch.
export function createClockwork() {
  const audio = new AudioContext();
  const output = audio.createGain();
  output.connect(audio.destination);
  // Load on the first turn. A partial winding may never be released.
  const loading = new AbortController();
  const waltz = fetch(withBase("/audio/worlds/minner/en-siste-dans.m4a"), { signal: loading.signal })
    .then(response => {
      if (!response.ok) throw new Error("Could not load En siste dans");
      return response.arrayBuffer();
    })
    .then(data => audio.decodeAudioData(data))
    .catch(() => undefined);

  function close() {
    if (loading.signal.aborted) return;
    loading.abort();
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
    // Resume in the release gesture, even if the recording is still loading.
    await audio.resume();
    const buffer = await waltz;
    if (loading.signal.aborted) return;
    if (!buffer) throw new Error("Music box audio unavailable");
    const song = audio.createBufferSource();
    song.buffer = buffer;
    const gain = audio.createGain();
    gain.gain.value = .18; // Match the level of the original chimes.
    song.connect(gain).connect(output);
    song.onended = () => {
      if (!loading.signal.aborted) onEnd();
    };
    song.start();
  }

  return { tick, play, close };
}
