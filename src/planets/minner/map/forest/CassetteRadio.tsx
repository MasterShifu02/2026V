import { useEffect, useRef, useState } from "react";
import { memories } from "../../../../app/profile";
import { songSource } from "../songs";
import { useForegroundAudio } from "../../../usePlanetMusic";

const cassette = { file: "tape.m4a", sample: "vintervann.m4a" };
const title = memories?.playlist[3] ?? "Vintervann";

export function CassetteRadio({ seated }: { seated: boolean }) {
  const tape = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const watch = useForegroundAudio();
  const request = useRef(0);

  useEffect(() => {
    const audio = tape.current!;
    const unwatch = watch(audio);
    if (seated) void Promise.resolve(songSource(cassette)).catch(() => {});
    return () => {
      request.current++;
      audio.pause();
      unwatch();
    };
  }, [seated, watch]);

  async function toggle() {
    const id = ++request.current;
    const audio = tape.current!;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setFailed(false);
    if (!audio.src || audio.error) {
      try {
        const source = songSource(cassette);
        const src = typeof source === "string" ? source : await source;
        if (id !== request.current) return;
        audio.src = src;
      } catch {
        if (id === request.current) setFailed(true);
        return;
      }
    }
    // The latch and tape hiss share the song's lead-in, so they stay in sync
    // and a single tap starts both on phones.
    void audio.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <>
      <audio ref={tape} preload="none" onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onError={() => { setFailed(true); setPlaying(false); }} />
      <button type="button" className="hike-radio" disabled={!seated} onClick={toggle}
        aria-label={`Kassettspiller – ${playing ? "Sett på pause" : "Spill"} ${title}`}
        aria-pressed={playing}>
        <svg viewBox="0 0 38 56" aria-hidden shapeRendering="crispEdges" fill="#11142b">
          {/* Yellow transport key and the raised switch on the ivory edge. */}
          <g className="hike-radio__key">
            <path d="M8 1H9V0H14V1H15V5H8Z"/>
            <path fill="#ffbd21" d="M9 1H14V4H9Z"/>
            <path fill="#fff788" d="M9 1H14V2H9Z"/>
          </g>
          <path d="M2 3H34V4H35V10H37V20H35V55H34V56H2V55H1V4H2Z"/>
          <path fill="#b9a583" d="M35 11H36V19H35Z"/>
          <path fill="#fffae8" d="M35 11H36V16H35Z"/>
          <path fill="#243858" d="M2 4H34V55H2Z"/>
          <path fill="#40618e" d="M3 4H28V53H3Z"/>
          <path fill="#5073a3" d="M3 5H28V11H3ZM3 13H27V32H24V39H20V46H4V47H3Z"/>
          <path fill="#759bd0" d="M3 5H27V6H3ZM3 6H4V11H3ZM3 13H4V40H3Z"/>
          <path fill="#bcdcff" d="M3 4H28V5H3Z"/>
          <path fill="#162541" d="M2 11H29V12H2ZM28 4H29V54H28Z"/>
          <path fill="#ba9860" d="M29 4H34V54H29Z"/>
          <path fill="#e4d3ae" d="M29 5H33V52H29Z"/>
          <path fill="#fff1cc" d="M29 5H33V19H32V25H33V37H29Z"/>
          <path fill="#fffdf2" d="M29 4H33V5H29ZM29 5H30V33H29Z"/>
          <path fill="#b29976" d="M30 17H31V20H32V21H30ZM30 36H32V38H30ZM32 48H33V51H32Z"/>
          {/* Recessed cassette window, two hubs and the tape direction arrow. */}
          <path fill="#8aa6c3" d="M8 20H18V46H8Z"/>
          <path d="M8 19H18V20H19V45H18V46H8V45H7V20H8Z"/>
          <path fill="#343245" d="M8 20H18V45H8Z"/>
          <path fill="#1b1927" d="M9 21H18V44H9Z"/>
          <path fill="#b8a08a" d="M10 28H17V37H10Z"/>
          <path fill="#e6d6bc" d="M10 28H16V36H10Z"/>
          <path fill="#f9e7c8" d="M10 28H16V29H10Z"/>
          {[24, 40].map(y => (
            <g key={y} transform={`translate(13 ${y})`}>
              <path fill="#56505c" d="M-2 -1H-1V-2H2V-1H3V2H2V3H-1V2H-2Z"/>
              <path fill="#111220" d="M-1 -1H2V2H-1Z"/>
              <path className="hike-radio__hub" fill="#ceb292" d="M0 -2H1V-1H0ZM-1 1H0V2H-1ZM2 0H3V1H2Z"/>
            </g>
          ))}
          <path fill="#e8f2ff" d="M23 29H24V31H25V33H26V34H24V37H23V34H21V33H22V31H23Z"/>
          <path className="hike-radio__light" d="M23 40H25V42H23Z"/>
          <g fill="#fff8e6" textAnchor="middle" fontWeight="bold">
            <text x="13" y="17" fontFamily="Georgia, serif" fontSize="5" textLength="16" lengthAdjust="spacingAndGlyphs">SONY</text>
            <text x="15" y="51" fontFamily="Arial, sans-serif" fontSize="4" textLength="21" lengthAdjust="spacingAndGlyphs">WALKMAN</text>
          </g>
          <path fill="#b8d2f4" d="M2 4V3H5V2H9V4H6V5H2ZM26 4V3H28V2H33V3H34V5H31V4Z"/>
          <path fill="#f1f6ff" d="M4 2H8V3H4ZM28 2H32V3H28Z"/>
        </svg>
      </button>
      {failed && seated && <span className="hike-radio__error" role="alert">Kunne ikke spille av kassetten. Prøv igjen.</span>}
    </>
  );
}
