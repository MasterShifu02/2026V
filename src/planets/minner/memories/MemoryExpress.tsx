import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { withBase } from "../../../shared/basePath";
import { updateSave, useGameSave } from "../../../shared/storage/gameSave";
import { useMapSounds } from "../map/useMapSounds";
import { ExpressScene } from "./ExpressScene";
import { postmark, shuffledCards, timeline, type Trip } from "./trips";
import "./express.css";

type TripProps = {
  running: boolean;
  powered: boolean;
  depart: (ride: boolean) => void;
};

function Picture({ trip }: { trip: Trip }) {
  return (
    <img alt={trip.country} draggable={false} src={withBase("/images/worlds/minner/postcards/" + trip.picture)} />
  );
}

function TrainLetter() {
  const [english, setEnglish] = useState(false);
  const language = english ? "en" : "nb";

  return (
    <div className="express-letter">
      <button
        type="button"
        className="express-translate"
        onClick={() => setEnglish(!english)}
        aria-label={english ? "Vis brevet på norsk" : "Oversett brevet til engelsk"}
      >
        <span aria-hidden>✦</span>
        {english ? "Norsk" : "English"}
      </button>
      <blockquote aria-live="polite" aria-atomic="true" lang={language}>
        <div className={english ? "express-translation-hidden" : "express-ink"}>
          Viktig beskjed!
          <br />
          <br />
          Det er minner som gir denne verdenen liv.
          <br />
          Når det siste toget kommer tilbake, tennes lysene igjen. jeg har prøvd alt jeg kan, men lykken er ikke på min side.
          <br />
          <br />
          Om noen leser dette, prøv å fikse minneekspressen! kanskje du har magien.
          <br />
          <br />
          Unasett hva, "dont be sad be happy".
          <cite> Adi</cite>
        </div>
        <div className={english ? "express-ink" : "express-translation-hidden"}>
          Dear Ani,
          <br />
          <br />
          This world runs on memories.
          <br />
          When the last train returns, so will the light.
          <br />
          <br />
          Someone mixed up our postcards.
          <br />I suspect the cat.
          <cite>With love, Adi</cite>
        </div>
      </blockquote>
    </div>
  );
}

function Departure({ ride }: { ride: () => void }) {
  const start = useRef<number>();
  const [pull, setPull] = useState(0);
  function release() {
    start.current = undefined;
    setPull(0);
  }
  return (
    <button
      className="express-lever"
      type="button"
      aria-label="Ta med Freia"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (start.current === undefined || !e.isPrimary) return;
        setPull(Math.max(0, Math.min(1, (e.clientX - start.current) / (e.currentTarget.clientWidth - 54))));
      }}
      onPointerUp={(e) => {
        if (
          e.isPrimary &&
          start.current !== undefined &&
          e.clientX - start.current >= 0.8 * (e.currentTarget.clientWidth - 54)
        )
          ride();
        release();
      }}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={(e) => {
        if (!e.detail) ride();
      }}
    >
      <span>Ta med Freia &nbsp; ››</span>
      <i aria-hidden style={{ left: "calc(7px + (100% - 54px) * " + pull + ")" }} />
    </button>
  );
}

type Drag = { id: number; x: number; y: number; moved: boolean };

export function MemoryExpress({ running, powered, depart }: TripProps) {
  const { stations } = useGameSave().minner;
  const [cards] = useState(shuffledCards);
  const [selected, setSelected] = useState<Trip>();
  const [preview, setPreview] = useState<Trip | "letter">();
  const [letterOpened, setLetterOpened] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [target, setTarget] = useState<number>();
  const [showCards, setShowCards] = useState(!powered);
  const sound = useMapSounds();
  const drag = useRef<Drag>();
  const dragged = useRef(false);
  const dismiss = useRef<HTMLButtonElement>(null);
  const placed = (trip: Trip) => stations.includes(trip.id);
  const count = timeline.filter(placed).length;
  const ready = count === timeline.length;

  useEffect(() => {
    if (preview) dismiss.current?.focus();
  }, [preview]);

  function choose(trip: Trip) {
    setFeedback("");
    if (trip === selected) setPreview(trip);
    else {
      setSelected(trip);
      sound("paper");
    }
  }

  function place(index: number, trip?: Trip) {
    if (placed(timeline[index])) {
      setPreview(timeline[index]);
      return;
    }
    if (!trip || placed(trip)) {
      setFeedback("Velg et postkort først.");
      return;
    }
    if (trip !== timeline[index]) {
      setSelected(trip);
      setFeedback("Kortet passer ikke her.");
      return;
    }
    updateSave({ minner: { stations: [trip.id] } });
    setSelected(undefined);
    setFeedback(trip.country + " er på plass. En ny kule henger på treet.");
    sound("wheel");
    sound(count + 1 === timeline.length ? "reveal" : 392 * Math.pow(2, count / 6));
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    e.currentTarget.style.translate = dx + "px " + dy + "px";
    e.currentTarget.dataset.dragging = "true";
    const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-stop]");
    setTarget(slot ? Number(slot.dataset.stop) : undefined);
  }

  function drop(e: PointerEvent<HTMLButtonElement>, trip: Trip) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-stop]");
    delete e.currentTarget.dataset.dragging;
    e.currentTarget.style.removeProperty("translate");
    setTarget(undefined);
    if (e.type === "pointerup" && d.moved && slot && !placed(timeline[Number(slot.dataset.stop)])) {
      place(Number(slot.dataset.stop), trip);
    }
    dragged.current = d.moved;
    drag.current = undefined;
  }

  const selectedCard = selected && !placed(selected) ? selected : undefined;
  const message = ready
    ? powered
      ? "Trykk på et postkort for å se det igjen."
      : "Alle om bord! Dra spaken mot høyre for å starte toget."
    : feedback ||
      (selectedCard ? selectedCard.country + " · Velg et stopp." : "Plasser postkortene ved riktig måned og år.");

  return (
    <>
      <div className="express-window">
        <ExpressScene count={count} powered={powered} />
        <button
          type="button"
          className="express-envelope"
          data-hint={!letterOpened && !preview || undefined}
          aria-label="Brev fra Adi på perrongen"
          aria-expanded={preview === "letter"}
          onClick={() => {
            sound("paper");
            setLetterOpened(true);
            setPreview(preview === "letter" ? undefined : "letter");
          }}
        >
          <svg viewBox="0 0 60 44" aria-hidden>
            <rect x="2" y="2" width="56" height="40" rx="3" fill="#e5ba77" stroke="#35171a" strokeWidth="3" />
            <path d="M4 40 30 17 56 40" fill="#f4d399" stroke="#a5643b" strokeWidth="2" />
            <path d="M4 4 30 26 56 4" fill="#fff0bf" stroke="#a5643b" strokeWidth="2" />
            <circle cx="30" cy="25" r="8" fill="#a32629" stroke="#7d201a" strokeWidth="2" />
            <path className="express-seal" d="m30 19 2 4 3 2-3 1-2 4-2-4-3-1 3-2Z" fill="#ffc97b" />
          </svg>
        </button>
      </div>
      <div className="express-board" style={{ "--stops": timeline.length } as CSSProperties}>
        {preview ? (
          <div
            className="express-preview"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                setPreview(undefined);
              }
            }}
          >
            {preview === "letter" ? (
              <TrainLetter />
            ) : (
              <div className="express-photo">
                <Picture trip={preview} />
                <strong>{preview.country}</strong>{" "}
                {placed(preview) && <time dateTime={preview.date}>{postmark(preview)}</time>}
              </div>
            )}
            <button ref={dismiss} type="button" className="express-link" onClick={() => setPreview(undefined)}>
              {showCards ? "Tilbake til tidslinjen" : "Til perrongen"}
            </button>
          </div>
        ) : !showCards ? (
          <>
            {running ? (
              <p>Toget er ute på tur. Snart er det tilbake ved perrongen.</p>
            ) : (
              <div className="visit__tickets">
                <button type="button" className="visit__action" onClick={() => depart(true)}>
                  Ta med Freia
                </button>
                <button type="button" className="visit__solo" onClick={() => depart(false)}>
                  Kjør en runde
                </button>
              </div>
            )}
            <button type="button" className="express-link" onClick={() => setShowCards(true)}>
              Åpne reiseminnene
            </button>
          </>
        ) : (
          <>
            <p className="express-message" role="status">
              {message}
            </p>
            <div className="express-route" aria-hidden>
              <span>Eldst</span>
              <i />
              <span>Nyest</span>
            </div>
            <div className="express-stops" aria-label="Tidslinje" role="group">
              {timeline.map((trip, index) => (
                <button
                  type="button"
                  key={trip.id}
                  data-stop={index}
                  aria-label={"Stopp " + (index + 1) + (placed(trip) ? " · " + trip.country : "")}
                  data-filled={placed(trip)}
                  data-active={index === target}
                  aria-describedby={"stop-date-" + index}
                  onClick={() => place(index, selectedCard)}
                >
                  <time id={"stop-date-" + index} dateTime={trip.date}>
                    {postmark(trip)}
                  </time>
                  {placed(trip) ? (
                    <>
                      <Picture trip={trip} />
                      <span>{trip.country}</span>
                    </>
                  ) : (
                    <b>{String(index + 1).padStart(2, "0")}</b>
                  )}
                </button>
              ))}
            </div>
            {!ready ? (
              <div className="express-tray">
                {cards.map((trip) => (
                  <div key={trip.id} className="express-pocket">
                    {!placed(trip) && (
                      <button
                        type="button"
                        className="express-card"
                        aria-label={trip.country}
                        aria-pressed={selectedCard === trip}
                        onPointerDown={(e) => {
                          if (!e.isPrimary || e.button !== 0) return;
                          e.currentTarget.setPointerCapture(e.pointerId);
                          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
                        }}
                        onPointerMove={move}
                        onPointerUp={(e) => drop(e, trip)}
                        onPointerCancel={(e) => drop(e, trip)}
                        onClick={(e) => {
                          if (!e.detail || !dragged.current) choose(trip);
                        }}
                      >
                        <Picture trip={trip} />
                        <span>{trip.country}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              !powered && (
                <div className="express-ready">
                  <small>✦ &nbsp; Ani & Freia &nbsp; · &nbsp; Sete C1 &nbsp; ✦</small>
                  <Departure ride={() => depart(true)} />
                </div>
              )
            )}
            {powered && (
              <button type="button" className="express-link" onClick={() => setShowCards(false)}>
                Til perrongen
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
