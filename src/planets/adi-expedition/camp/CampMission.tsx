import { type MouseEvent, useState } from "react";
import { useDelayedAction } from "../../../shared/useDelayedAction";
import { useBackgroundMusic } from "../../../shared/useBackgroundMusic";
import { withBase } from "../../../shared/basePath";
import { campAudioConfig } from "./campAudio";
import { useCampFeedback } from "./useCampFeedback";
import "./styles.css";

type CampMissionProps = {
  recipientName: string;
  onBackToPortal: () => void;
  onMissionCompleted: () => void;
};

type ClickMarker = {
  id: number;
  x: number;
  y: number;
  isHit: boolean;
};

function isLeftThumbHit(normalizedX: number, normalizedY: number): boolean {
  return normalizedX >= 0.35 && normalizedX <= 0.38 && normalizedY >= 0.67 && normalizedY <= 0.71;
}

export function CampMission({
  recipientName,
  onBackToPortal,
  onMissionCompleted
}: CampMissionProps): JSX.Element {
  const [isSolved, setIsSolved] = useState(false);
  const [showRewardPopup, setShowRewardPopup] = useState(false);
  const [isReturningToPortal, returnToPortal] = useDelayedAction(1300);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [clickMarker, setClickMarker] = useState<ClickMarker | null>(null);
  const music = useBackgroundMusic(campAudioConfig);
  const playFeedbackSound = useCampFeedback();

  const handleImageClick = (event: MouseEvent<HTMLImageElement>) => {
    if (isSolved) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - bounds.left) / bounds.width;
    const normalizedY = (event.clientY - bounds.top) / bounds.height;

    const isHit = isLeftThumbHit(normalizedX, normalizedY);
    setClickMarker({
      id: (clickMarker?.id ?? 0) + 1,
      x: normalizedX * 100,
      y: normalizedY * 100,
      isHit
    });

    if (isHit) {
      playFeedbackSound("hit");
      setIsSolved(true);
      setShowRewardPopup(true);
      onMissionCompleted();
      return;
    }

    playFeedbackSound("miss");
    setWrongAttempts((previous) => previous + 1);
  };

  const handleTakeStoneToPortal = () => {
    if (isReturningToPortal) {
      return;
    }

    setShowRewardPopup(false);
    returnToPortal(onBackToPortal);
  };

  return (
    <main className="camp-mission-page">
      <section className="camp-mission-shell">
        <p className="camp-mission__eyebrow">Camp Dossier // Esquie</p>
        <div className="camp-mission__music-row">
          <button type="button" className="camp-mission__music-button" onClick={music.toggle}>
            {music.isPlaying ? "Pause music" : "Play music"}
          </button>
          {music.notice && <p className="camp-mission__music-status">{music.notice}</p>}
        </div>
        <h1>Ryktene peker mot Esquie</h1>
        <p>
          {recipientName}, speidere fra Camp sier at Esquie har sett en glodende stein og gjemmer den i skyggene.
          Hvis du overbeviser Esquie, kan du sikre enda en stein til samlingen din.
        </p>

        <p className="camp-mission__goal">
          Oppdrag: Esquie er trist. Finn riktig sted a trykke pa Esquie for a kille ham sa han vil snakke.
        </p>
        <div className="camp-mission__statusbar">
          <span className={`camp-chip ${isSolved ? "is-success" : ""}`}>
            {isSolved ? "Stein sikret" : "Status: aktivt oppdrag"}
          </span>
          <span className="camp-chip">Forsok: {wrongAttempts}</span>
        </div>

        {!isSolved && (
          <p className="camp-mission__hint">
            {wrongAttempts === 0
              ? "Tips: Esquie ler bare nar du treffer et veldig spesifikt punkt."
              : `Ikke helt riktig... prov igjen. Forsok: ${wrongAttempts}`}
          </p>
        )}

        {isSolved && <p className="camp-mission__hint is-success">Riktig! Esquie begynner endelig a le.</p>}

        <figure className="camp-mission-figure">
          <div className="camp-mission-figure__hud">
            <span>Camp Sensor</span>
            <span>Esquie Mood: {isSolved ? "Glad" : "Trist"}</span>
          </div>
          <img
            src={withBase("/images/worlds/adi-expedition/Esquie.png")}
            alt="Esquie i Camp"
            loading="eager"
            onClick={handleImageClick}
          />
          {clickMarker && (
            <span
              key={clickMarker.id}
              className={`camp-click-marker ${clickMarker.isHit ? "is-hit" : "is-miss"}`}
              style={{
                left: `${clickMarker.x}%`,
                top: `${clickMarker.y}%`
              }}
              aria-hidden
            />
          )}
          <span className="camp-mission-figure__scanline" aria-hidden />
        </figure>

        <button
          type="button"
          className="camp-mission__back"
          onClick={onBackToPortal}
          disabled={isReturningToPortal}
        >
          Tilbake til portal-kartet
        </button>

        {showRewardPopup && (
          <div className="camp-reward-backdrop">
            <section
              className="camp-reward-popup"
              role="dialog"
              aria-modal="true"
              aria-label="Stein funnet"
            >
              <p className="camp-reward-popup__eyebrow">Oppdrag fullfort</p>
              <h2>Esquie stoler på deg</h2>
              <p>
                Esquie: "Du fikk meg til a le... ta denne steinen. Den er din nå :)."
              </p>
              <p className="camp-reward-popup__stone">Du mottok: Aether Stone</p>
              <button type="button" onClick={handleTakeStoneToPortal}>
                Ta steinen til portalen
              </button>
            </section>
          </div>
        )}

        {isReturningToPortal && (
          <div className="camp-return-sequence" aria-hidden>
            <div className="camp-return-sequence__stone" />
            <p className="camp-return-sequence__text">Aether Stone synkroniseres med portalen...</p>
          </div>
        )}
      </section>
    </main>
  );
}
