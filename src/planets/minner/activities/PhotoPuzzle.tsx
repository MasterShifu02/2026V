import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { withBase } from "../../../shared/basePath";
import "./puzzle.css";

const photo = withBase("/images/worlds/minner/freia-arrival.webp");
const saveKey = "ani_minner_puzzle_v1";
const columns = 4;
const rows = 3;
const count = columns * rows;

function shuffle() {
  const pieces = Array.from({ length: count }, (_, i) => i);
  // Swap with an earlier tile each time so no piece begins in its final spot.
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  return pieces;
}

function loadPieces(): number[] {
  const saved = sessionStorage.getItem(saveKey)?.split(",").map(Number);
  if (saved?.length === count && new Set(saved).size === count &&
      saved.every(i => Number.isInteger(i) && i >= 0 && i < count)) return saved;
  return shuffle();
}

type Drag = { pointer: number; slot: number; x: number; y: number; moving: boolean };

export function PhotoPuzzle({ onSolved, children }: { onSolved: () => void; children: ReactNode }) {
  const [pieces, setPieces] = useState(loadPieces);
  const [selected, setSelected] = useState<number>();
  const [preview, setPreview] = useState(false);
  const drag = useRef<Drag>();
  const correct = pieces.filter((piece, i) => piece === i).length;
  const solved = correct === count;

  useEffect(() => {
    sessionStorage.setItem(saveKey, pieces.join(","));
    if (solved) onSolved();
  }, [pieces, solved, onSolved]);

  function swap(a: number, b: number) {
    setSelected(undefined);
    if (a === b || a === pieces[a] || b === pieces[b]) return;
    const next = pieces.slice();
    [next[a], next[b]] = [next[b], next[a]];
    setPieces(next);
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, slot: number) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointer: event.pointerId, slot, x: event.clientX, y: event.clientY, moving: false };
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    const x = event.clientX - start.x, y = event.clientY - start.y;
    if (!start.moving && Math.hypot(x, y) < 6) return;
    start.moving = true;
    event.currentTarget.style.translate = x + "px " + y + "px";
    event.currentTarget.dataset.dragging = "true";
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    const tile = event.currentTarget;
    tile.style.removeProperty("translate");
    delete tile.dataset.dragging;
    if (event.type !== "pointerup" || !start.moving) {
      drag.current = undefined;
      return;
    }
    const rect = tile.parentElement!.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) / rect.width * columns);
    const y = Math.floor((event.clientY - rect.top) / rect.height * rows);
    if (x >= 0 && y >= 0 && x < columns && y < rows) swap(start.slot, y * columns + x);
  }

  return (
    <>
      <p className="visit__label">Huset</p>
      <h2 id="visit-title">{solved ? "Et helt minne" : "På kjøkkenbordet"}</h2>
      {children}
      <div className="puzzle" data-solved={solved} role="group" aria-label="Bildepuslespill">
        {preview || solved ? (
          <img src={photo} alt="Freia på taket over den opplyste kanalbyen" draggable={false} />
        ) : pieces.map((piece, i) => {
          const locked = piece === i;
          return (
            <button type="button" key={piece} className="puzzle__piece"
              aria-label={`Brikke ${piece + 1}, plass ${i + 1}${locked ? ", riktig" : ""}`}
              aria-pressed={selected === i} disabled={locked}
              style={{
                width: 100 / columns + "%", height: 100 / rows + "%",
                transform: `translate(${i % columns * 100}%, ${Math.floor(i / columns) * 100}%)`,
                backgroundImage: "url(" + photo + ")",
                backgroundSize: `${columns * 100}% ${rows * 100}%`,
                backgroundPosition: `${piece % columns * 100 / (columns - 1)}% ${Math.floor(piece / columns) * 100 / (rows - 1)}%`
              }}
              onPointerDown={event => startDrag(event, i)}
              onPointerMove={moveDrag} onPointerUp={drop} onPointerCancel={drop}
              onClick={event => {
                // A drop can also dispatch a click. Keyboard clicks have no pointer detail.
                if (event.detail && drag.current?.moving) return;
                if (selected === undefined) setSelected(i);
                else swap(selected, i);
              }}>
              {locked && <span aria-hidden>✓</span>}
            </button>
          );
        })}
      </div>
      <div className="puzzle__info" role="status">
        <strong>{correct} av {count} på plass</strong>
        <p>{solved ? "Alle brikkene har funnet hjem. Se hva som lyser over døra!" : preview ? "Se etter lyset i vinduene og buen på broen."
          : selected === undefined ? "Trykk på to brikker for å bytte plass, eller dra dem." : "Velg en brikke å bytte med."}</p>
      </div>
      {solved ? (
        <button type="button" className="visit__action" onClick={() => setPieces(shuffle())}>Legg på nytt</button>
      ) : (
        <button type="button" className="visit__action" onClick={() => {
          setSelected(undefined);
          setPreview(!preview);
        }}>{preview ? "Vis brikkene" : "Se hele bildet"}</button>
      )}
    </>
  );
}
