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
  usePageTitle("Universet");
  const parallax = useParallax();
  const music = useBackgroundMusic(universeAudioConfig);
  const [selected, setSelected] = useState<Planet | null>(null);
  const [isUnlocking, unlock] = useDelayedAction(900);

  function dismissPlanet() {
    if (!isUnlocking) setSelected(null);
  }

  return (
    <main
      className="ticket-gate-page"
      {...parallax}
      onClick={({ target }) => {
        if (target instanceof Element && !target.closest("button, .universal-ticket")) {
          dismissPlanet();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") dismissPlanet();
      }}
    >
      <StarfieldCanvas />
      <h1 className="ticket-gate-title">The Universe</h1>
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
        <section className={`ticket-gate-console ${hasAccessKey ? "has-ticket" : ""}`} aria-label={selected.name}>
          <p className="ticket-gate-console__eyebrow">PLANET DETECTED</p>
          {hasAccessKey ? (
            <UniversalAccessTicket
              key={selected.path}
              planet={selected}
              holderName={recipientName}
              departing={isUnlocking}
              onTravel={() => unlock(() => onTravel(selected.path))}
            />
          ) : (
            <>
              <h2>{selected.name}</h2>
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
