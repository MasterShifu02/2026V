import { useEffect, useRef } from "react";
import { MusicBox, type MusicBoxLock } from "../activities/MusicBox";
import { MemoryExpress } from "../memories/MemoryExpress";
import { MemoryTree, type TreeAlbum } from "../memories/MemoryTree";
import { TreeStar } from "../memories/TreeStar";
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
        <span>Magisk snøfnugg <small>(snøklode)</small></span>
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

function Help({ powered }: { powered: boolean }) {
  return (
    <>
      <div className="visit__freia" role="img" aria-label="Freia, en støvgrå sibirkatt med blå øyne og rødt skjerf" />
      <h2 id="visit-title">På tur med Freia</h2>
      <p>Trykk i snøen eller styr Freia med piltastene eller WASD. Hun finner veien rundt skinnene når du trykker på et sted.</p>
      <p>Følg stien ned forbi gaven. Det går tyngre i dyp snø. Trykk nederst på stien for å gå helt til vannet, og på utsikten for å gå hjem.</p>
      <p>Velg huset, toget eller spilledåsen. Når Freia er fremme, trykker du igjen eller bruker <kbd>E</kbd>.</p>
      <p>Klapp Freia ved å trykke på henne eller på <kbd>K</kbd>. Prøv tre klapp på rad!</p>
      <p>Trykk på den røde esken for å legge Freia, og to ganger for å vekke henne. Konvolutten ved siden av er brevet fra Adi.</p>
      <p>{powered ? "På perrongen kan du ta Freia med på toget eller la toget kjøre alene."
        : "Sorter postkortene på perrongen og dra i spaken. Kjør en hel runde rundt juletreet med Freia for å få strømmen tilbake og låse opp huset."}</p>
      {powered && <p>Trykk på en lysende julekule for å se et reiseminne, eller på stjernen for å velge neste eventyr.</p>}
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
          <p>Strømmen er borte. Kanskje Freia kan få i gang toget?</p>
        </>}
        {panel === "train" && <MemoryExpress running={running} powered={powered} depart={depart} />}
        {panel === "star" && <TreeStar />}
        {typeof panel === "object" && <MemoryTree {...panel} />}
        {panel === "box" && <MusicBox {...box} />}
        {panel === "help" && <Help powered={powered} />}
      </div>
    </dialog>
  );
}
