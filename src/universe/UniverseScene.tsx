import { useState } from "react";
import type { Planet } from "../planets/planet";
import { StarfieldCanvas } from "../shared/starfield/StarfieldCanvas";
import { useBackgroundMusic } from "../shared/useBackgroundMusic";
import { useDelayedAction } from "../shared/useDelayedAction";
import { usePageTitle } from "../shared/usePageTitle";
import { UniversalAccessTicket } from "./UniversalAccessTicket";
import { universeAudioConfig } from "./universeAudio";
import { useParallax } from "./useParallax";
import "./styles.css";

type UniverseSceneProps = {
  recipientName: string;
  planets: readonly Planet[];
  hasAccessKey: boolean;
  onRequestAccessKey: () => void;
  onTravel: (path: string) => void;
};

export function UniverseScene({
  recipientName,
  planets,
  hasAccessKey,
  onRequestAccessKey,
  onTravel
}: UniverseSceneProps) {
  usePageTitle("Tomt Univers");
  const parallax = useParallax();
  const music = useBackgroundMusic(universeAudioConfig);
  const [selected, setSelected] = useState<Planet | null>(null);
  const [isUnlocking, unlock] = useDelayedAction(900);
  const [isTicketLaidDown, setIsTicketLaidDown] = useState(false);
  const multiple = planets.length > 1;

  return (
    <main className={`ticket-gate-page ${multiple ? "has-multiple-planets" : ""}`} {...parallax}>
      <StarfieldCanvas />
      <h1 className="ticket-gate-title">The Univers</h1>
      <button type="button" className="ticket-gate-music-control" onClick={music.toggle}>
        {music.isPlaying ? "Pause music" : "Play music"}
      </button>

      <div className="ticket-planet-layer">
        {planets.map((planet) => (
          <button
            key={planet.path}
            type="button"
            className={`ticket-planet ${selected === planet ? "is-discovered" : ""}`}
            style={planet.hueShift ? { filter: `hue-rotate(${planet.hueShift}deg)` } : undefined}
            onClick={() => setSelected(planet)}
            disabled={isUnlocking}
            aria-label={`Aktiver inngangen til ${planet.name}`}
            aria-pressed={selected === planet}
          >
            <span className="ticket-planet__ring" />
            <span className="ticket-planet__surface">
              <span className="ticket-planet__lights" />
              <span className="ticket-planet__park-sign">{planet.badge}</span>
              <span className="ticket-planet__orbit ticket-planet__orbit--one" />
              <span className="ticket-planet__orbit ticket-planet__orbit--two" />
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <section className="ticket-gate-console" aria-label={selected.name}>
          <p className="ticket-gate-console__eyebrow">Port Detektert</p>
          <h2>Planet {selected.name}</h2>
          {hasAccessKey ? (
            <>
              <p>Universnøkkelen er klar. Bruk den for å låse opp porten.</p>
              <button
                type="button"
                className="ticket-gate-console__ticket-toggle"
                onClick={() => setIsTicketLaidDown((previous) => !previous)}
                aria-expanded={!isTicketLaidDown}
              >
                {isTicketLaidDown ? "Vis nøkkel" : "Legg ned nøkkel"}
              </button>
              <div className={`ticket-gate-console__ticket-wrap ${isTicketLaidDown ? "is-collapsed" : ""}`}>
                <UniversalAccessTicket
                  className="ticket-gate-console__ticket"
                  destination={selected.name}
                  holderName={recipientName}
                />
              </div>
              <button
                type="button"
                className="ticket-gate-console__unlock"
                onClick={() => unlock(() => onTravel(selected.path))}
                disabled={isUnlocking}
              >
                {isUnlocking ? "Låser opp..." : "Reis til planeten"}
              </button>
            </>
          ) : (
            <>
              <p>Porten krever en universnøkkel fra Black Hole.</p>
              <button type="button" className="ticket-gate-console__unlock" onClick={onRequestAccessKey}>
                Start Black Hole-quizen
              </button>
            </>
          )}
        </section>
      )}
    </main>
  );
}
