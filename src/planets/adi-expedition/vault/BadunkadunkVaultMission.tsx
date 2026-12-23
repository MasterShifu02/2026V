import { names } from "../../../app/profile";
import { useState } from "react";
import { useBackgroundMusic } from "../../../shared/useBackgroundMusic";
import { withBase } from "../../../shared/basePath";
import { missionAudioConfig } from "../missionAudio";
import { useNevronDialogue } from "./useNevronDialogue";
import "./styles.css";

type BadunkadunkVaultMissionProps = {
  recipientName: string;
  onBackToPortal: () => void;
};

const NEVRON_IMAGE = withBase("/images/worlds/adi-expedition/nevron.png");

export function BadunkadunkVaultMission({
  recipientName,
  onBackToPortal
}: BadunkadunkVaultMissionProps): JSX.Element {
  const [imageMissing, setImageMissing] = useState(false);
  const [showChoicePopup, setShowChoicePopup] = useState(false);
  const music = useBackgroundMusic(missionAudioConfig);
  const dialogue = useNevronDialogue(recipientName);

  function choose(action: () => void) {
    setShowChoicePopup(false);
    action();
  }

  return (
    <main className="vault-mission-page">
      <section className="vault-mission-shell">
        <p className="vault-mission__eyebrow">Vault Brief // Badunkadunk</p>
        <div className="vault-mission__music-row">
          <button type="button" className="vault-mission__music-button" onClick={music.toggle}>
            {music.isPlaying ? "Pause music" : "Play music"}
          </button>
          {music.notice && <p className="vault-mission__music-status">{music.notice}</p>}
        </div>
        <h1>Badunkadunk Vault er aktivt</h1>
        <p>
          {recipientName}, neste spor sier at Nevron patruljerer hvelvet og skjuler Chrono Stone.
        </p>
        <div className="vault-mission__statusbar">
          <span className={`vault-chip ${dialogue.isTalking ? "is-active" : ""}`}>
            {dialogue.isTalking ? "Nevron snakker..." : "Nevron venter"}
          </span>
          <span className="vault-chip">Samtaler: {dialogue.talkCount}</span>
          <span className="vault-chip">Replay siste replikk: {dialogue.finalReplayCount}</span>
        </div>
        {dialogue.actionMessage && <p className="vault-mission__feedback">{dialogue.actionMessage}</p>}

        {dialogue.canReplyAsAni && (
          <div className="vault-mission__reply-box">
            <p>{names.recipient} sin tur:</p>
            <button type="button" onClick={dialogue.handleAniReply}>
              {names.recipient}: "Suck it! Get to the point."
            </button>
          </div>
        )}

        {dialogue.canReplayFinalLine && (
          <div className="vault-mission__replay-box">
            <button type="button" onClick={dialogue.replayFinalLine}>
              Spill siste replikk igjen
            </button>
          </div>
        )}

        <figure className="vault-mission-figure">
          {!imageMissing ? (
            <img
              src={NEVRON_IMAGE}
              alt="Nevron i Badunkadunk Vault"
              loading="eager"
              onError={() => setImageMissing(true)}
              onClick={() => setShowChoicePopup(true)}
            />
          ) : (
            <div className="vault-mission-figure__missing">
              <p>Fant ikke Nevron-bildet.</p>
              <p>Legg filen i `public/images/worlds/adi-expedition/`.</p>
            </div>
          )}
        </figure>

        <button type="button" className="vault-mission__back" onClick={onBackToPortal}>
          Tilbake til portal-kartet
        </button>

        {showChoicePopup && (
          <div className="vault-choice-backdrop">
            <section className="vault-choice-popup" role="dialog" aria-modal="true" aria-label="Nevron-valg">
              <p className="vault-choice-popup__eyebrow">Nevron Interaksjon</p>
              <h2>Hva vil du gjore?</h2>
              <div className="vault-choice-popup__actions">
                <button type="button" onClick={() => choose(dialogue.handleTalkChoice)}>
                  Snakke med Nevron
                </button>
                <button type="button" className="is-danger" onClick={() => choose(dialogue.handleKillChoice)}>
                  Drepe Nevron
                </button>
              </div>
              <button
                type="button"
                className="vault-choice-popup__cancel"
                onClick={() => setShowChoicePopup(false)}
              >
                Avbryt
              </button>
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
