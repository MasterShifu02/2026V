import { useEffect, useRef } from "react";
import { HouseKey } from "../activities/HouseKey";
import { PhotoPuzzle } from "../activities/PhotoPuzzle";
import { MusicBox, type MusicBoxLock } from "../activities/MusicBox";
import { drawTrain, trainAngle } from "./train";
import type { Place } from "./world";
import "./visit.css";

export type Panel = Place | "help";

type VisitProps = {
  panel: Panel;
  box: MusicBoxLock;
  running: boolean;
  powered: boolean;
  depart: (ride: boolean) => void;
  onSolved: () => void;
  walkTo: (id: Place) => void;
  close: () => void;
};

function Platform({ running, powered, depart }: Pick<VisitProps, "running" | "powered" | "depart">) {
  const preview = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = preview.current?.getContext("2d");
    if (!c) return;
    c.setTransform(1, 0, 0, 1, -460, -608);
    drawTrain(c, trainAngle(0), .5, { engineOn: powered, warmth: powered ? 1 : 0 });
  }, [powered]);
  if (!powered) return (
    <>
      <p className="visit__label">Est. 1896</p>
      <h2 id="visit-title">The Memory Express</h2>
      <canvas ref={preview} className="visit__train" width="434" height="186" aria-hidden />
      <blockquote className="visit__plaque">
        This world runs on memories.<br />When the last train returns,<br />so will the light.
        <cite>— Adi</cite>
      </blockquote>
      <button type="button" className="visit__action" onClick={() => depart(true)}>Ta med Freia</button>
    </>
  );
  return (
    <>
      <p className="visit__label">Perrongen</p>
      <h2 id="visit-title">Minnetoget</h2>
      <canvas ref={preview} className="visit__train" width="434" height="186" aria-hidden />
      <p aria-live="polite">{running
        ? "Toget er ute på tur. Snart er det tilbake ved perrongen."
        : "Det er en ledig plass på den røde vogna. Skal Freia bli med rundt juletreet?"}</p>
      {!running && <div className="visit__tickets">
        <button type="button" className="visit__action" onClick={() => depart(true)}>Ta med Freia</button>
        <button type="button" className="visit__solo" onClick={() => depart(false)}>Kjør en runde</button>
      </div>}
    </>
  );
}

function Help({ powered }: { powered: boolean }) {
  return (
    <>
      <div className="visit__freia" role="img" aria-label="Freia, en støvgrå sibirkatt med blå øyne og rødt skjerf" />
      <h2 id="visit-title">På tur med Freia</h2>
      <p>Trykk i snøen eller styr Freia med piltastene eller WASD. Hun finner veien rundt skinnene når du trykker på et sted.</p>
      <p>Velg huset, toget eller spilledåsen. Når Freia er fremme, trykker du igjen eller bruker <kbd>E</kbd>.</p>
      <p>Klapp Freia ved å trykke på henne eller på <kbd>K</kbd>. Prøv tre klapp på rad!</p>
      <p>Trykk på den røde esken for å legge Freia, og to ganger for å vekke henne. Konvolutten ved siden av er brevet fra Adi.</p>
      <p>{powered ? "På perrongen kan du ta Freia med på toget eller la toget kjøre alene."
        : "Kjør en hel runde rundt juletreet med Freia for å få strømmen tilbake og låse opp huset."}</p>
    </>
  );
}

export function Visit({ panel, box, powered, running, depart, close, onSolved, walkTo }: VisitProps) {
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
        {panel === "house" && !powered && <>
          <h2 id="visit-title">Huset er låst</h2>
          <p>Strømmen er borte. Kanskje Freia kan få i gang toget?</p>
        </>}
        {panel === "house" && powered && (
          <PhotoPuzzle onSolved={onSolved}>
            <HouseKey unlocked={box.unlocked} goToBox={() => walkTo("box")} />
          </PhotoPuzzle>
        )}
        {panel === "train" && <Platform running={running} powered={powered} depart={depart} />}
        {panel === "box" && <MusicBox {...box} />}
        {panel === "help" && <Help powered={powered} />}
      </div>
    </dialog>
  );
}
