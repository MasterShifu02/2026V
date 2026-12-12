import { useEffect, useRef } from "react";
import { PhotoPuzzle } from "../activities/PhotoPuzzle";
import { MusicBox } from "../activities/MusicBox";
import { drawTrain, trainAngle } from "./train";
import type { Place } from "./world";
import "./visit.css";

export type Panel = Place | "help";

type VisitProps = {
  panel: Panel;
  running: boolean;
  depart: (ride: boolean) => void;
  onSolved: () => void;
  close: () => void;
};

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
        : "Det er en ledig plass på den røde vogna. Skal katten bli med rundt juletreet?"}</p>
      {!running && <div className="visit__tickets">
        <button type="button" className="visit__action" onClick={() => depart(true)}>Ta med katten</button>
        <button type="button" className="visit__solo" onClick={() => depart(false)}>Kjør en runde</button>
      </div>}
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
      <p>Trykk på katten eller bruk <kbd>K</kbd> for å gi den litt kos. På perrongen kan du ta katten med på toget eller la toget kjøre alene.</p>
    </>
  );
}

export function Visit({ panel, running, depart, close, onSolved }: VisitProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog className={`visit visit--${panel}`} ref={dialog} aria-labelledby="visit-title" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="visit__inside">
        <button type="button" className="visit__close" aria-label="Lukk" onClick={close}>×</button>
        {panel === "house" && <PhotoPuzzle onSolved={onSolved} />}
        {panel === "train" && <Platform running={running} depart={depart} />}
        {panel === "box" && <MusicBox />}
        {panel === "help" && <Help />}
        <button type="button" className="visit__back" onClick={close}>Tilbake til kartet</button>
      </div>
    </dialog>
  );
}
