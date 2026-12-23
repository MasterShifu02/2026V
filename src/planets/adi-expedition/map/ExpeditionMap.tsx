import { names } from "../../../app/profile";
import { useState, type CSSProperties } from "react";
import { MapMusic } from "./MapMusic";
import { missions, type Mission, type MissionId } from "./missions";
import "./styles.css";

type ExpeditionMapProps = {
  recipientName: string;
  worldName: string;
  completed: Record<MissionId, boolean>;
  hasAllThreeStones: boolean;
  onStartMission: (missionId: MissionId) => void;
};

export function ExpeditionMap({
  recipientName,
  worldName,
  completed,
  hasAllThreeStones,
  onStartMission
}: ExpeditionMapProps) {
  const [selected, setSelected] = useState<Mission>(missions[0]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const canStartSelectedMission = selected.id !== "finale" || hasAllThreeStones;

  function missionStatus(id: MissionId) {
    if (completed[id]) return "Fullfort";
    if (id === "finale") return hasAllThreeStones ? "Apen" : "Last";
    return "Ikke fullfort";
  }

  return (
    <main className="world-map-page">
      <section className="world-map-shell">
        <MapMusic />
        <section className="world-map-stage">
          <section className="world-map-canvas" aria-label={`${worldName} kart`}>
            <article className={`world-map-alert ${isAlertOpen ? "is-open" : "is-closed"}`}>
              <div className="world-map-alert__top">
                <p className="world-map-alert__eyebrow">Nodsignal // Prioritet 33</p>
                <button
                  type="button"
                  className="world-map-alert__toggle"
                  onClick={() => setIsAlertOpen((previous) => !previous)}
                  aria-expanded={isAlertOpen}
                >
                  {isAlertOpen ? "Lukk" : "Apne"}
                </button>
              </div>
              {isAlertOpen && (
                <>
                  <h1>Francois har kidnappet {names.creator}</h1>
                  <p>
                    Francuis truer alle i Lumiere og sier at han kun slipper {names.creator} fri når han har fatt
                    tilbake sine 3 steiner.
                  </p>
                  <p>
                    {recipientName}, Gestral Stone er sikret 1/3. Hent de 2 neste steinene i Camp og
                    Badunkadunk Vault.
                  </p>
                </>
              )}
            </article>

            {missions.map((mission) => {
              const style = {
                "--portal-x": mission.positionX,
                "--portal-y": mission.positionY
              } as CSSProperties;

              return (
                <button
                  key={mission.id}
                  type="button"
                  style={style}
                  className={`world-map-node world-map-node--${mission.id} world-map-node--label-${mission.labelSide} ${selected.id === mission.id ? "is-active" : ""}`}
                  onClick={() => setSelected(mission)}
                >
                  <span className="world-map-node__pin" />
                  <span className="world-map-node__label">
                    <span className="world-map-node__title">{mission.title}</span>
                    <span className="world-map-node__zone">{mission.zoneName}</span>
                    <span className="world-map-node__stone">{mission.stoneName}</span>
                  </span>
                </button>
              );
            })}
          </section>

          <section className="world-map-panel">
            <p className="world-map-panel__eyebrow">Operasjon Frigjoring</p>
            <h2>Tre steiner ma hentes</h2>
            <p className="world-map-panel__story">
              Francois holder {names.creator} fanget. Samle alle tre steiner for a aktivere porten og slippe {names.creator}
              fri.
            </p>
            <ul className="world-map-stone-list">
              <li className="is-active">
                <span className="world-map-stone-list__stone">Gestral Stone</span>
                <span className="world-map-stone-list__status">Mottatt</span>
              </li>
              {missions.map((mission) => (
                <li key={mission.id} className={mission.id === selected.id ? "is-active" : ""}>
                  <span className="world-map-stone-list__stone">{mission.stoneName}</span>
                  <span className="world-map-stone-list__status">
                    {missionStatus(mission.id)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="world-map-panel__divider" />

            <p className="world-map-panel__eyebrow">Valgt Oppdrag</p>
            <h3 className="world-map-panel__title">{selected.title}</h3>
            <p className="world-map-panel__location">{selected.zoneName}</p>
            <button
              type="button"
              onClick={() => onStartMission(selected.id)}
              disabled={!canStartSelectedMission}
            >
              {selected.id === "camp" && "Start Camp-oppdraget"}
              {selected.id === "vault" && "Start Badunkadunk Vault"}
              {selected.id === "finale" && !hasAllThreeStones && "Last til tre steiner"}
              {selected.id === "finale" && hasAllThreeStones && !completed.finale && "Mot Francois"}
              {selected.id === "finale" && completed.finale && "Se sluttoppropet igjen"}
            </button>
            {!canStartSelectedMission && (
              <p className="world-map-panel__hint">
                Denne sonen apnes nar du har Gestral Stone + steinene fra Camp og Badunkadunk Vault.
              </p>
            )}
          </section>
        </section>
      </section>
    </main>
  );
}
