import { useId, useState } from "react";
import { siteConfig } from "../app/siteConfig";
import type { Planet } from "../planets/planet";
import { TicketIssuer } from "../shared/TicketIssuer";
import "./ticket.css";

type UniversalAccessTicketProps = {
  planet: Planet;
  holderName: string;
  departing: boolean;
  message?: string;
  onTravel: (ticket: DOMRect) => void;
};

function buildTicketCode(destination: string, holderName: string): string {
  const destinationTag = destination.replace(/[^a-zA-Z0-9]/g, "").slice(0, 4).toUpperCase() || "NODE";
  const holderTag = holderName.replace(/[^a-zA-Z0-9]/g, "").slice(0, 3).toUpperCase() || "USR";
  return `${destinationTag}-${holderTag}-33`;
}

function MorseBarcode() {
  // "Jeg elsker deg". A dot is one unit, a dash is three.
  // Each mark includes a one-unit gap. Spaces extend it to three or seven.
  const message = ".--- . --.   . .-.. ... -.- . .-.   -.. . --.";
  let x = 0;
  const bars = [];
  for (const signal of message) {
    if (signal === " ") {
      x += 2;
    } else {
      const width = signal === "." ? 1 : 3;
      bars.push(<rect key={x} x={x} width={width} height="1" />);
      x += width + 1;
    }
  }
  return (
    <svg viewBox={`0 0 ${x - 1} 1`} preserveAspectRatio="none" fill="currentColor" role="img" aria-label="Jeg elsker deg i morsekode">
      {bars}
    </svg>
  );
}

function TicketDetails({ planet, holderName }: Pick<UniversalAccessTicketProps, "planet" | "holderName">) {
  return (
    <div className="ticket-front">
      <div className="ticket-front__heading">
        <svg viewBox="0 0 42 30" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="21" cy="15" r="11" />
          <path d="M10 15C-14 37 55 6 32 12" transform="rotate(-4 21 15)" />
          <path d="m34 1 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor" stroke="none" />
        </svg>
        Universal Access Ticket
      </div>
      <h2>{planet.name}</h2>
      <dl>
        <div><dt>Passasjer</dt><dd>{holderName}</dd></div>
        <div><dt>Sete</dt><dd>{siteConfig.seatNumber}</dd></div>
      </dl>
    </div>
  );
}

export function UniversalAccessTicket({ planet, holderName, departing, message, onTravel }: UniversalAccessTicketProps) {
  const [view, setView] = useState<"front" | "back" | "hidden">("front");
  const showNote = view === "back" && !departing;
  const noteId = useId();

  if (view === "hidden") {
    return (
      <>
        <h2>{planet.name}</h2>
        <button type="button" className="ticket-reveal" onClick={() => setView("front")} aria-expanded={false}>
          Vis nøkkel
        </button>
      </>
    );
  }

  return (
    <article className="universal-ticket" aria-label="Universal access ticket">
      {message && !departing && <p className="ticket-message">{message}</p>}
      <div className="ticket-paper">
        <div className="ticket-main">
          <div className={`ticket-turn ${showNote ? "is-flipped" : ""}`}>
            <div className="ticket-face" aria-hidden={showNote}>
              <TicketDetails planet={planet} holderName={holderName} />
            </div>
            <div className="ticket-face ticket-back" aria-hidden={!showNote}>
              <span aria-hidden>✧ ✦ ✧</span>
              <p id={noteId}>{planet.ticketNote ?? planet.name}</p>
            </div>
          </div>
          <TicketIssuer />
        </div>

        <div className="ticket-stub">
          <div className="ticket-seal" aria-hidden>{planet.badge}</div>
          <div className="ticket-code">
            <MorseBarcode />
            {buildTicketCode(planet.name, holderName)}
          </div>
          <button
            type="button"
            className="ticket-flip"
            onClick={() => setView(showNote ? "front" : "back")}
            disabled={departing}
            aria-describedby={showNote ? noteId : undefined}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 10a9 9 0 0 1 15-5l3 3m0-5v5h-5M21 14A9 9 0 0 1 6 19l-3-3m0 5v-5h5" />
            </svg>
            {showNote ? "Vis forsiden" : "Snu billetten"}
          </button>
        </div>
        <div className="ticket-actions">
          <button type="button" className="ticket-hide" onClick={() => setView("hidden")} aria-expanded disabled={departing}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M5 8l7 7 7-7" /></svg>
            Legg ned nøkkel
          </button>
          <button type="button" className="ticket-travel"
            onClick={event => onTravel(event.currentTarget.closest("article")!.getBoundingClientRect())} disabled={departing}>
            {departing ? "God reise!" : "Reis til planeten"}
            <svg viewBox="0 0 24 24" aria-hidden><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </article>
  );
}
