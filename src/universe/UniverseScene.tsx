import { useEffect, useRef, useState } from "react";
import { getSave, updateSave } from "../shared/storage/gameSave";
import { Settings } from "./Settings";
import type { Planet } from "../planets/planet";
import { StarfieldCanvas } from "../shared/starfield/StarfieldCanvas";
import { useBackgroundMusic } from "../shared/useBackgroundMusic";
import type { Departure, Journey } from "./travel/journey";
import { portalJourney } from "./travel/portal";
import type { Sky } from "../shared/starfield/useStarfieldAnimation";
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
  onTravel: (departure: Departure) => void;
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
  const [isUnlocking, setUnlocking] = useState(false);
  const [journey, setJourney] = useState<Journey>();

  const sky = useRef<Sky | null>(null);
  const [welcome, setWelcome] = useState(() => {
    const { lastVisit } = getSave();
    return lastVisit > 0 && Date.now() - lastVisit >= 24 * 60 * 60 * 1000;
  });

  useEffect(() => {
    updateSave({ universe: { entered: true, prelude: true }, lastVisit: Date.now() });
    if (!welcome) return;
    const timer = window.setTimeout(() => setWelcome(false), 6500);
    return () => window.clearTimeout(timer);
  }, []);

  function select(planet: Planet) {
    if (planet === selected) return;
    setWelcome(false);
    setSelected(planet);
    if (hasAccessKey) setJourney(planet.prepareJourney?.() ?? portalJourney(planet.path));
  }

  function depart(ticket: DOMRect) {
    if (!selected || !journey || isUnlocking) return;
    setUnlocking(true);
    music.fadeOut(660);
    onTravel({ journey, ticket, planet: selected.name, sky: sky.current });
  }

  function dismissPlanet() {
    if (!isUnlocking) setSelected(null);
  }

  return (
    <main
      className="ticket-gate-page" data-departing={isUnlocking}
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
      <StarfieldCanvas skyRef={sky} />
      <h1 className="ticket-gate-title">The Universe</h1>
      {welcome && <p className="universe-welcome">Welcome back, {recipientName}. The stars missed you.</p>}
      <Settings playing={music.isPlaying} toggle={music.toggle} />
      <button type="button" className="ticket-gate-music-control" onClick={music.toggle}>
        {music.isPlaying ? "Pause music" : "Play music"}
      </button>

      <div className="ticket-planet-layer">
        {planets.map((planet) => (
          <button
            key={planet.path}
            type="button"
            className={["ticket-planet", planet.planetClassName, selected === planet && "is-discovered"]
              .filter(Boolean).join(" ")}
            onClick={() => select(planet)}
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
              message={journey?.message}
              onTravel={depart}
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
