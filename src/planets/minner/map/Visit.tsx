import { names, memories } from "../../../app/profile";
import { useEffect, useRef, useState } from "react";
import { useForegroundAudio } from "../../usePlanetMusic";
import { MusicBox, type MusicBoxLock } from "../activities/MusicBox";
import { MemoryExpress } from "../memories/MemoryExpress";
import { MemoryTree, type TreeAlbum } from "../memories/MemoryTree";
import { TreeStar } from "../memories/TreeStar";
import { Handwriting } from "./forest/Handwriting";
import { keepsake } from "./snowman";
import type { Place } from "./world";
import "./visit.css";

export type Panel = Place | "olaf" | "help" | "star" | TreeAlbum;

type VisitProps = {
  panel: Panel;
  box: MusicBoxLock;
  running: boolean;
  powered: boolean;
  depart: (ride: boolean) => void;
  close: () => void;
};

function OlafGifts({ close }: { close: () => void }) {
  const icons = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = icons.current!.getContext("2d")!;
    c.clearRect(0, 0, 480, 208);
    for (const [kind, x] of [["key", 120], ["flake", 360]] as const) {
      const brass = kind === "key";
      const tint = brass ? "#ffdc87" : "#9fedff";
      c.strokeStyle = tint + "66";
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(x, 104, 58, 0, Math.PI * 2);
      c.stroke();
      keepsake(c, kind, x, 104, brass ? 6.2 : 5.2);
      c.fillStyle = tint;
      for (const [dx, dy, r] of [[-55, -18, 6], [49, 31, 4], [61, -40, 3], [-36, 47, 2]]) {
        c.fillRect(x + dx - 1.5, 104 + dy - r, 3, r * 2);
        c.fillRect(x + dx - r, 104 + dy - 1.5, r * 2, 3);
      }
    }
  }, []);
  return (
    <>
      <h2 id="visit-title">Gaver fra Olaf</h2>
      <q lang="en">Woow! You are worth melting for.</q>
      <div className="visit__keepsakes">
        <canvas ref={icons} width={480} height={208} aria-hidden />
        <span>Messingnøkkel <small>(skuff)</small></span>
        <span>Snøstjerne av Minner <small>(snøklode)</small></span>
      </div>
      <button type="button" className="visit__action" onClick={close}>
        <svg viewBox="0 0 16 14" width="18" height="16" fill="currentColor" aria-hidden>
          <path d="M4 1h1V0h2v1h1v3H7v1H5V4H4zM9 1h1V0h2v1h1v3h-1v1h-2V4H9zM0 5h1V4h2v1h1v3H3v1H1V8H0zM13 5h2V4h1v4h-1v1h-2V8h-1V6h1zM3 11h1V9h2V7h1V6h3v1h1v2h1v1h1v3h-1v1H9v-1H7v1H4v-1H3z"/>
        </svg>
        Mjeeo
      </button>
    </>
  );
}

const reminder = memories?.help.slice(2) ?? [];

function HandwrittenReminder() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 7000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <span className="visit__handwriting" data-waiting={!ready || undefined}>
      <span className="winter__voice">{reminder.join(" ")}</span>
      <Handwriting text={reminder[0]} delay={0} duration={2.1} />
      <Handwriting text={reminder[1]} delay={2.3} duration={2} />
    </span>
  );
}

function Help() {
  const voice = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [failed, setFailed] = useState(false);
  const watch = useForegroundAudio();
  useEffect(() => {
    const audio = voice.current!;
    const unwatch = watch(audio);
    return () => {
      audio.pause();
      unwatch();
    };
  }, [watch]);

  function toggle() {
    const audio = voice.current!;
    if (!audio.paused) return audio.pause();
    setFailed(false);
    if (audio.error) audio.load();
    void audio.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <>
      <div className="visit__freia" aria-hidden />
      <h2 id="visit-title" lang="en">{memories?.help[0]}</h2>
      <audio ref={voice} preload="none" src={memories?.media.get("audio/help-menu.m4a")}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setFinished(true); }}
        onError={() => { setPlaying(false); setFailed(true); }} />
      <button type="button" className="visit__action visit__voice" onClick={toggle}
        aria-label={failed ? "Prøv igjen" : playing ? "Sett opptaket på pause" : "Spill av opptaket"}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d={failed ? "M20 5v8h-8l3-3a5 5 0 1 0 1 6h4a9 9 0 1 1-2-9z"
            : playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3v18l15-9z"} />
        </svg>
      </button>
      {finished && (
        <p lang="en" role="status">
          {memories?.help[1]}
          <HandwrittenReminder />
        </p>
      )}
    </>
  );
}

export function Visit({ panel, box, powered, running, depart, close }: VisitProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog lang="nb" className={`visit visit--${typeof panel === "string" ? panel : "tree"}`} ref={dialog} aria-labelledby="visit-title" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="visit__inside">
        {panel === "olaf" ? <OlafGifts close={close} /> :
          <button type="button" className="visit__close" aria-label="Lukk" onClick={close}>×</button>}
        {panel === "house" && !powered && <>
          <h2 id="visit-title">Huset er låst</h2>
          <p>Strømmen er borte. Kanskje {names.pet} kan få i gang toget?</p>
        </>}
        {panel === "train" && <MemoryExpress running={running} powered={powered} depart={depart} />}
        {panel === "star" && <TreeStar />}
        {typeof panel === "object" && <MemoryTree {...panel} />}
        {panel === "box" && <MusicBox {...box} />}
        {panel === "help" && (memories ? <Help /> : <>
          <div className="visit__freia" aria-hidden />
          <h2 id="visit-title">Ta en liten pause</h2>
          <p>Det er ingen hast. Se deg rundt i snøen og følg de små lysglimtene når du er klar.</p>
        </>)}
      </div>
    </dialog>
  );
}
