import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { withBase } from "../../../../shared/basePath";
import { paintDeck } from "./turntable";
import "./records.css";

// Files live under public/audio/worlds/minner. Each sleeve sets its vinyl colour.
export const openingRecord = { title: "La vie en rose", file: "la-vie-en-rose.mp3", color: "#16d5c0" };
const records = [
  openingRecord,
  { title: "I Think They Call This Love", file: "i-think-they-call-this-love.mp3", color: "#ee3044" },
  { title: "Until I Found You", file: "until-i-found-you.mp3", color: "#ac73ff" }
];
type RecordSide = typeof records[number];

// Owned by the room, so closing the picker never interrupts a song.
export function useRecords() {
  const [audio] = useState(() => new Audio());
  const [side, setSide] = useState(openingRecord);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    audio.onplaying = () => setPlaying(true);
    audio.onpause = audio.onwaiting = audio.onended = () => setPlaying(false);
    audio.onerror = () => {
      setPlaying(false);
      setError(true);
    };
    return () => {
      audio.onplaying = audio.onpause = audio.onwaiting = audio.onended = audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [audio]);

  const toggle = useCallback((next: RecordSide) => {
    if (next === side && !audio.paused && !audio.error) {
      audio.pause();
      return;
    }
    setError(false);
    if (next !== side || !audio.src || audio.error) {
      setPlaying(false);
      setSide(next);
      audio.src = withBase("/audio/worlds/minner/" + next.file);
    }
    void audio.play().catch(reason => {
      if (reason.name !== "AbortError") {
        setPlaying(false);
        setError(true);
      }
    });
  }, [audio, side]);
  return { audio, side, playing, error, toggle };
}

type Player = ReturnType<typeof useRecords>;

export function Deck({ player }: { player: Player }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { side, playing, audio } = player;
  const arm = useRef(playing ? 1 : 0);
  useLayoutEffect(() => {
    const draw = paintDeck(ref.current!);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const step = motion.matches ? 1 : Math.min(1, (now - (last || now)) / 380);
      last = now;
      arm.current = playing ? Math.min(1, arm.current + step) : Math.max(0, arm.current - step);
      // 33 1/3 RPM. The needle travels inwards as the song plays.
      const progress = audio.duration ? audio.currentTime / audio.duration : 0;
      const position = arm.current * (.64 + .36 * progress);
      draw(side.color, motion.matches ? 0 : audio.currentTime * Math.PI * 10 / 9, position);
      if (!motion.matches && (playing || arm.current > 0)) frame = requestAnimationFrame(tick);
    };
    const refresh = () => {
      cancelAnimationFrame(frame);
      tick(performance.now());
    };
    motion.addEventListener("change", refresh);
    refresh();
    return () => {
      motion.removeEventListener("change", refresh);
      cancelAnimationFrame(frame);
    };
  }, [audio, playing, side]);

  return <canvas className="deck" ref={ref} width={136} height={112} aria-hidden
    data-record={side.title} data-playing={playing} />;
}

export function RecordMenu({ player, close }: { player: Player; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog className="visit records" aria-labelledby="records-title" ref={ref} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="records__inside">
        <button type="button" className="visit__close" onClick={close} aria-label="Lukk">×</button>
        <h2 id="records-title">Platespilleren</h2>
        <div className="records__stage" aria-hidden>
          <span>✧<br/>✦</span>
          <Deck player={player} />
          <span>✦<br/>✧</span>
        </div>
        <div className="records__list">
          {records.map(record => {
            const active = player.playing && record === player.side;
            return (
              <button key={record.file} type="button" className="records__song"
                aria-label={(active ? "Sett på pause" : "Spill") + " " + record.title}
                data-playing={active} onClick={() => player.toggle(record)}>
                <span className="records__disc" style={{ color: record.color }} aria-hidden />
                {record.title}
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d={active ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3v18l14-9z"} />
                </svg>
              </button>
            );
          })}
          {player.error && <p role="alert">Kunne ikke spille av plata. Prøv igjen.</p>}
        </div>
      </div>
    </dialog>
  );
}
