import type { ForestSound } from "./forestPass";

// Short mono cues. Wood under tension releases in small, uneven pulses.
// The gust uses the same air as the regular wind, with a lower resonance.
export function forestSamples(samples: Float32Array, rate: number, cue: ForestSound) {
  let air = 0, low = 0, phase = 0;
  const tau = 2 * Math.PI;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const p = i / samples.length;
    const noise = Math.random() * 2 - 1;
    air += (noise - air) * Math.min(1, 9200 / rate);
    low += (air - low) * Math.min(1, 1450 / rate);
    const swell = Math.sin(Math.PI * p);
    if (cue === "skid") {
      // Fine snow scraped off the ice, with a second hoof catching briefly.
      const scrape = .72 + .17 * Math.sin(31 * t) + .11 * Math.sin(93 * t);
      samples[i] = swell * swell * scrape * (.035 * (air - low) + .055 * low);
    } else if (cue === "snap") {
      const crack = Math.exp(-68 * t) + (t > .058 ? .62 * Math.exp(-43 * (t - .058)) : 0);
      const splinters = t > .12 ? Math.exp(-10 * (t - .12)) : 0;
      samples[i] = crack * (.074 * air + .012 * Math.sin(tau * 628 * t) + .014 * Math.sin(tau * 276 * t))
        + .016 * splinters * air * Math.sin(81 * t);
    } else if (cue === "creak") {
      phase += tau * (167 + 36 * swell + 6 * Math.sin(17 * t) + 5 * air) / rate;
      const grain = Math.pow(.5 + .5 * Math.cos(76 * t + 4 * Math.sin(12 * t)), 4);
      const wood = Math.sin(phase) + .43 * Math.sin(phase * 2.13) + .21 * Math.sin(phase * 3.7);
      samples[i] = swell * swell * (.25 + grain) * (.008 * wood + .014 * air);
    } else {
      phase += tau * (104 + 26 * swell + low * 6) / rate;
      samples[i] = swell * swell * (.061 * low + .004 * Math.sin(phase));
    }
  }

  // A little sound returns through the trees, with no separate echo node.
  for (const delay of [.094, .163]) {
    const offset = Math.round(delay * rate);
    for (let i = offset; i < samples.length; i++) samples[i] += samples[i - offset] * .16;
  }
}

export function playForestSound(audio: AudioContext, cue: ForestSound) {
  const duration = { snap: .94, creak: 1.53, hollow: 2.05, skid: 1.45 }[cue];
  const buffer = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
  forestSamples(buffer.getChannelData(0), audio.sampleRate, cue);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const pan = audio.createStereoPanner();
  pan.pan.value = cue === "snap" ? -.46 : cue === "creak" ? .29 : 0;
  if (cue === "skid") {
    pan.pan.setValueAtTime(-.25, audio.currentTime);
    pan.pan.linearRampToValueAtTime(.35, audio.currentTime + duration);
  }
  source.connect(pan).connect(audio.destination);
  source.start();
  return source;
}
