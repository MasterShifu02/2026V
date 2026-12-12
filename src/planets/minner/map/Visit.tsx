import { useEffect, useRef, useState } from "react";
import { withBase } from "../../../shared/basePath";
import { drawTrain, trainAngle } from "./train";
import type { Place } from "./world";
import "./visit.css";

export type Panel = Place | "help";

type VisitProps = {
  panel: Panel;
  running: boolean;
  depart: () => void;
  close: () => void;
};

function House() {
  const [whole, setWhole] = useState(false);
  return (
    <>
      <p className="visit__label">Huset</p>
      <h2 id="visit-title">På kjøkkenbordet</h2>
      <div className="visit__photo" data-whole={whole}>
        <img src={withBase("/images/worlds/minner/arrival.webp")} alt="Katten på taket over den opplyste kanalbyen" />
      </div>
      <p>Et puslespill i lyset fra vinduet. Kjenner du igjen utsikten?</p>
      <button type="button" className="visit__action" onClick={() => setWhole(!whole)}>
        {whole ? "Vis brikkene" : "Se hele bildet"}
      </button>
    </>
  );
}

function Platform({ running, depart }: Pick<VisitProps, "running" | "depart">) {
  const preview = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = preview.current?.getContext("2d");
    if (!c) return;
    c.setTransform(1, 0, 0, 1, -460, -608);
    drawTrain(c, trainAngle(0), .5);
  }, []);
  return (
    <>
      <p className="visit__label">Perrongen</p>
      <h2 id="visit-title">Minnetoget</h2>
      <canvas ref={preview} className="visit__train" width="434" height="186" aria-hidden />
      <p aria-live="polite">{running
        ? "Toget er ute på tur. Snart er det tilbake ved perrongen."
        : "Her begynner reisen gjennom historien vår. Vil du se toget ta en runde rundt juletreet?"}</p>
      {!running && <button type="button" className="visit__action" onClick={depart}>Kjør en runde</button>}
    </>
  );
}

function MusicBox() {
  return (
    <>
      <p className="visit__label">Spilledåsen</p>
      <div className="visit__box" aria-hidden />
      <h2 id="visit-title" lang="en">Reasons Why I Love You</h2>
      <blockquote lang="en">“I wish I could watch the first <em>Dune</em> again, just so I could sit next to her.”</blockquote>
    </>
  );
}

function Help() {
  return (
    <>
      <p className="visit__label">Minner</p>
      <h2 id="visit-title">Spor i snøen</h2>
      <p>Trykk der du vil gå, eller bruk piltastene eller WASD. Katten finner veien rundt skinnene når du trykker på et sted.</p>
      <p>Velg huset, toget eller spilledåsen. Når katten er fremme, trykker du igjen eller bruker <kbd>E</kbd>.</p>
      <p>Du kan alltid gå til perrongen, også når toget er ute på tur.</p>
    </>
  );
}

export function Visit({ panel, running, depart, close }: VisitProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog className="visit" ref={dialog} aria-labelledby="visit-title" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="visit__inside">
        <button type="button" className="visit__close" aria-label="Lukk" onClick={close}>×</button>
        {panel === "house" && <House />}
        {panel === "train" && <Platform running={running} depart={depart} />}
        {panel === "box" && <MusicBox />}
        {panel === "help" && <Help />}
        <button type="button" className="visit__back" onClick={close}>Tilbake til kartet</button>
      </div>
    </dialog>
  );
}
