import { personalize, names } from "../../../app/profile";
import { useState } from "react";
import type { CSSProperties } from "react";
import { useBackgroundMusic } from "../../../shared/useBackgroundMusic";
import { withBase } from "../../../shared/basePath";
import { valentineAudioConfig } from "./valentineAudio";
import "./styles.css";

type ValentineCongratsSceneProps = {
  recipientName: string;
  onBackToPortal: () => void;
};

const ADI_IMAGE = withBase("/images/worlds/adi-expedition/Adi.png");

const heartParticles = Array.from({ length: 16 }, (_, index) => ({
  id: `heart-${index}`,
  style: {
    "--heart-left": `${6 + index * 6}%`,
    "--heart-delay": `${(index % 7) * 0.7}s`,
    "--heart-duration": `${10 + (index % 5) * 2}s`,
    "--heart-size": `${10 + (index % 4) * 4}px`
  } as CSSProperties
}));

const sparkParticles = Array.from({ length: 20 }, (_, index) => ({
  id: `spark-${index}`,
  style: {
    "--spark-left": `${4 + index * 4.7}%`,
    "--spark-top": `${8 + (index % 6) * 14}%`,
    "--spark-delay": `${(index % 8) * 0.35}s`
  } as CSSProperties
}));

const flowerRain = Array.from({ length: 44 }, (_, index) => ({
  id: `flower-rain-${index}`,
  style: {
    "--flower-left": `${2 + (index % 22) * 4.5}%`,
    "--flower-delay": `${(index % 11) * 0.22}s`,
    "--flower-duration": `${5.8 + (index % 6) * 0.75}s`,
    "--flower-size": `${10 + (index % 5) * 4}px`,
    "--flower-tilt": `${-20 + (index % 9) * 5}deg`
  } as CSSProperties
}));

const portraitBursts = Array.from({ length: 18 }, (_, index) => ({
  id: `portrait-burst-${index}`,
  style: {
    "--portrait-petal-left": `${6 + (index % 6) * 16}%`,
    "--portrait-petal-delay": `${(index % 9) * 0.12}s`,
    "--portrait-petal-duration": `${2.6 + (index % 4) * 0.3}s`,
    "--portrait-petal-size": `${8 + (index % 5) * 3}px`,
    "--portrait-petal-drift": `${-28 + (index % 8) * 8}px`
  } as CSSProperties
}));

export function ValentineCongratsScene({
  recipientName,
  onBackToPortal
}: ValentineCongratsSceneProps): JSX.Element {
  const [imageMissing, setImageMissing] = useState(false);
  const [isPortraitMagic, setIsPortraitMagic] = useState(false);
  const [isBlooming, setIsBlooming] = useState(false);
  const music = useBackgroundMusic(valentineAudioConfig);

  const handleTogglePortraitMagic = () => {
    setIsPortraitMagic((previous) => !previous);
  };

  const handleStartBloom = () => {
    if (isBlooming) {
      return;
    }

    setIsBlooming(true);
  };

  return (
    <main className={`valentine-congrats-page ${isBlooming ? "is-blooming" : ""}`}>
      <div className="valentine-cosmos" aria-hidden>
        {heartParticles.map((particle) => (
          <span key={particle.id} className="valentine-cosmos__heart" style={particle.style} />
        ))}
        {sparkParticles.map((particle) => (
          <span key={particle.id} className="valentine-cosmos__spark" style={particle.style} />
        ))}
      </div>

      {isBlooming && (
        <div className="valentine-flower-rain" aria-hidden>
          {flowerRain.map((flower) => (
            <span key={flower.id} style={flower.style} />
          ))}
        </div>
      )}

      <section className="valentine-congrats-shell">
        <p className="valentine-congrats__eyebrow">Valentinsdagen // Sluttmelding</p>
        <button type="button" className="valentine-music-control" onClick={music.toggle}>
          {music.isPlaying ? "Pause music" : "Play music"}
        </button>
        {music.notice && <p className="valentine-music-status">{music.notice}</p>}
        <h1>Miluju te kjære</h1>

        <div className="valentine-congrats-layout">
          <figure className={`valentine-congrats-portrait ${isPortraitMagic ? "is-magic" : ""}`}>
            {!imageMissing ? (
              <>
                <img
                  src={ADI_IMAGE}
                  alt={personalize("Adi sender en varm valentins-hilsen")}
                  loading="eager"
                  onError={() => setImageMissing(true)}
                />
                <button
                  type="button"
                  className="valentine-portrait-magic-button"
                  onClick={handleTogglePortraitMagic}
                >
                  {isPortraitMagic ? "Calm magic" : "Magic photo"}
                </button>
                {isPortraitMagic && (
                  <div className="valentine-portrait-burst" aria-hidden>
                    {portraitBursts.map((petal) => (
                      <span key={petal.id} style={petal.style} />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="valentine-congrats-portrait__missing">
                <p>Fant ikke bildet av {names.creator}.</p>
                <p>Legg bildet i `public/images/worlds/adi-expedition/`.</p>
              </div>
            )}
          </figure>

          <section className="valentine-card-stage">
            <button
              type="button"
              className="valentine-card-open-button"
              onClick={handleStartBloom}
              disabled={isBlooming}
            >
              {isBlooming ? "Kortet er apnet" : "Apne blomsterbrevet"}
            </button>

            <div className={`valentine-envelope ${isBlooming ? "is-opened" : ""}`} aria-live="polite">
              <span className="valentine-envelope__glow" aria-hidden />
              <span className="valentine-envelope__flap" aria-hidden />
              <div className="valentine-envelope__body">
                <section className="valentine-message-card">
                  <p className="valentine-message-card__line">
                    Happy Valentine {recipientName} Being with you feels like home. Thank you for the way you care, the way you laugh, and the way you make normal days feel special, just like you. I love you more than I can fit into this card, and this is basicaly infinite, but I’ll spend every day trying to show you. I hope you liked the litle Valentine game I made for you, with eventualy more planets for you to explore soon. Jeg elsker deg!
                  </p>
                </section>
              </div>
            </div>

            {isBlooming && (
              <div className="valentine-bloom-reveal">
                <div className="valentine-flowers valentine-flowers--bouquet is-blooming" aria-hidden>
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </section>
        </div>

        {isBlooming && (
          <div className="valentine-fireworks is-active" aria-hidden>
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        )}

        <button type="button" className="valentine-congrats__back" onClick={onBackToPortal}>
          Tilbake til portal-kartet
        </button>
      </section>
    </main>
  );
}
