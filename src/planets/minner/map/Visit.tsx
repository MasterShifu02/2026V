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
    c.clearRect(0, 0, 480, 200);
    keepsake(c, "key", 120, 100, 5.6);
    keepsake(c, "flake", 360, 100, 4.7);
  }, []);
  return (
    <>
      <h2 id="visit-title">Gaver fra Olaf</h2>
      <div className="visit__keepsakes">
        <canvas ref={icons} width={480} height={200} aria-hidden />
        <span>Messingnøkkel</span>
        <span>Magisk snøfnugg</span>
      </div>
      <button type="button" className="visit__action" onClick={close}>Takk, Olaf!</button>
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
