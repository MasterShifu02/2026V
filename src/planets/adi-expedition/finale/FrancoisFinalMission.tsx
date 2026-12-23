import { names } from "../../../app/profile";
import { useState } from "react";
import { useDelayedAction } from "../../../shared/useDelayedAction";
import { useBackgroundMusic } from "../../../shared/useBackgroundMusic";
import { withBase } from "../../../shared/basePath";
import { missionAudioConfig } from "../missionAudio";
import "./styles.css";

type FrancoisFinalMissionProps = {
  recipientName: string;
  onMissionCompleted: () => void;
};

const FRANCOIS_IMAGE = withBase("/images/worlds/adi-expedition/Francois.jpeg");

export function FrancoisFinalMission({
  recipientName,
  onMissionCompleted
}: FrancoisFinalMissionProps): JSX.Element {
  const [imageMissing, setImageMissing] = useState(false);
  const [isDeliveringStones, deliverStones] = useDelayedAction(900);
  const music = useBackgroundMusic(missionAudioConfig);

  return (
    <main className="francois-final-page">
      <section className="francois-final-shell">
        <p className="francois-final__eyebrow">Sluttoppdrag // Francois Throne</p>
        <div className="francois-final__music-row">
          <button type="button" className="francois-final__music-button" onClick={music.toggle}>
            {music.isPlaying ? "Pause music" : "Play music"}
          </button>
          {music.notice && <p className="francois-final__music-status">{music.notice}</p>}
        </div>
        <h1>Francois venter ved den siste porten</h1>
        <figure className="francois-final-portrait">
          {!imageMissing ? (
            <img
              src={FRANCOIS_IMAGE}
              alt="Francois ved Rift Citadel"
              loading="eager"
              onError={() => setImageMissing(true)}
            />
          ) : (
            <div className="francois-final-portrait__missing">
              <p>Fant ikke Francois-bildet.</p>
              <p>Legg filen i `public/images/worlds/adi-expedition/`.</p>
            </div>
          )}
        </figure>
        <p>
          {recipientName}, du star foran Francois med tre steiner i hendene. Han holder {names.creator} fanget i
          rift-tronen og krever at du overleverer alt.
        </p>

        <p>Overlever steinene for a tvinge fram avtalen og fa {names.creator} fri.</p>
        <button
          type="button"
          className="francois-final__action"
          onClick={() => deliverStones(onMissionCompleted)}
          disabled={isDeliveringStones}
        >
          {isDeliveringStones ? "Francois godtar steinene..." : "Overlever de tre steinene"}
        </button>
      </section>
    </main>
  );
}
