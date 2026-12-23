import { names } from "../../../app/profile";
import { useState } from "react";
import { useDelayedAction } from "../../../shared/useDelayedAction";
import { withBase } from "../../../shared/basePath";
import { StarfieldCanvas } from "../../../shared/starfield/StarfieldCanvas";
import { gestralDialogue } from "./gestralDialogue";
import "./styles.css";

type GestralBriefingSceneProps = {
  recipientName: string;
  worldName: string;
  onAcceptFirstStone: () => void;
};

const GESTRAL_IMAGE = withBase("/images/worlds/adi-expedition/Gestral.jpg");

export function GestralBriefingScene({
  recipientName,
  worldName,
  onAcceptFirstStone
}: GestralBriefingSceneProps): JSX.Element {
  const [imageMissing, setImageMissing] = useState(false);
  const [isAcceptingStone, acceptStone] = useDelayedAction(1300);

  return (
    <main className="gestral-briefing-page">
      <StarfieldCanvas />
      <section className="gestral-briefing-shell">
        <p className="gestral-briefing__eyebrow">Mote I Tomrommet</p>
        <h1>{gestralDialogue.title}</h1>
        <figure className="gestral-briefing-portrait">
          {!imageMissing ? (
            <img
              src={GESTRAL_IMAGE}
              alt="Gestral budbringer i tomrommet"
              loading="eager"
              onError={() => setImageMissing(true)}
            />
          ) : (
            <div className="gestral-briefing-portrait__missing">
              <p>Fant ikke Gestral-bildet.</p>
              <p>Legg filen i `public/images/worlds/adi-expedition/`.</p>
            </div>
          )}
        </figure>
        <section className="gestral-dialogue" aria-label="Gestral-dialog">
          {gestralDialogue.lines.map((line) => (
            <p key={line.text}>
              <strong>{line.speaker}:</strong> {line.text}
            </p>
          ))}
          <p className="gestral-dialogue__ani">
            <strong>{recipientName}:</strong> hmm... {names.creator} trenger min hjelp i {worldName} planet.
          </p>
        </section>

        <div className="gestral-briefing__actions">
          <button type="button" onClick={() => acceptStone(onAcceptFirstStone)} disabled={isAcceptingStone}>
            {isAcceptingStone ? "Stein synkroniseres..." : "Ta imot Gestral Stone"}
          </button>
        </div>
      </section>
      {isAcceptingStone && (
        <div className="gestral-return-sequence" aria-hidden>
          <div className="gestral-return-sequence__stone" />
          <p className="gestral-return-sequence__text">Gestral Stone synkroniseres med portalen...</p>
        </div>
      )}
    </main>
  );
}
