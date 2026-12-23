import { useGameSave, updateSave } from "../../../shared/storage/gameSave";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { memories } from "../../../app/profile";
import { withBase } from "../../../shared/basePath";
import { board, columns, looseTransform, rows, seams, shapes } from "./jigsaw";
import "./puzzle.css";

const photo = memories?.media.get("puzzle/front.webp") ?? withBase("/images/worlds/minner/puzzle-winter.svg");
const hint = memories?.media.get("puzzle/back.webp") ?? withBase("/images/worlds/minner/puzzle-letter.svg");
const description = memories ? "To som lener seg inntil hverandre under nordlyset" : "En hytte under nordlyset";
const count = columns * rows;

function PuzzleDetails({ reverse = false }: { reverse?: boolean }) {
  return (
    <>
      <svg className="puzzle__cuts" viewBox={board} aria-hidden>
        <g transform={reverse ? `translate(${columns * 100} 0) scale(-1 1)` : undefined}>
          <path d={seams} stroke="#fff9dc" transform="translate(0.55 0.7)" />
          <path d={seams} stroke="#180f22" />
        </g>
      </svg>
      <svg className="puzzle__turn" viewBox="0 0 24 24" aria-hidden>
        <path d="M3 10a9 9 0 0 1 16-3l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 3l-2-3m0 6v-6h6" />
      </svg>
    </>
  );
}

function shuffle() {
  const pieces = Array.from({ length: count }, (_, i) => i);
  // Swap with an earlier tile each time so no piece begins in its final spot.
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  return pieces;
}

type Drag = { pointer: number; slot: number; x: number; y: number; moving: boolean };

export function PhotoPuzzle() {
  const { puzzle } = useGameSave().minner;
  const [initial] = useState(shuffle);
  const pieces = puzzle ?? initial;
  const [selected, setSelected] = useState<number>();
  const [preview, setPreview] = useState(false);
  const [back, setBack] = useState(false);
  const drag = useRef<Drag>();
  const correct = pieces.filter((piece, i) => piece === i).length;
  const solved = correct === count;

  function flip() {
    if (!back) updateSave({ minner: { jacketClue: true } });
    setBack(!back);
  }

  useEffect(() => {
    if (!puzzle) updateSave({ minner: { puzzle: initial } });
  }, [puzzle, initial]);

  useEffect(() => {
    if (!preview) return;
    const timer = window.setTimeout(() => setPreview(false), 5000);
    return () => window.clearTimeout(timer);
  }, [preview]);

  function setPieces(next: number[]) {
    const complete = next.every((piece, i) => piece === i);
    updateSave({ minner: complete ? { puzzle: next, decorated: true } : { puzzle: next } });
  }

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
      <p className="visit__label"><span id={solved ? "visit-title" : undefined}>Huset</span></p>
      {!solved && <h2 id="visit-title">På arbeidsbenken</h2>}
      <div className="puzzle" data-solved={solved} role="group" aria-label="Bildepuslespill">
        {solved ? (
          <button type="button" className="puzzle__card" data-back={back} onClick={flip}
            aria-label={back ? "Vis forsiden" : "Vis baksiden"} aria-describedby={back ? "puzzle-note" : undefined}>
            <span className="puzzle__front" aria-hidden={back}>
              <img src={photo} alt={description} draggable={false} />
              <PuzzleDetails />
            </span>
            <span className="puzzle__note" id="puzzle-note" aria-hidden={!back}>
              <img src={hint} alt="PS. Se i lommen på jakken min." draggable={false} />
              <PuzzleDetails reverse />
            </span>
          </button>
        ) : preview ? (
          <img src={photo} alt={description} draggable={false} />
        ) : pieces.map((piece, i) => {
          const locked = piece === i;
          const { outline, viewBox } = shapes[piece];
          return (
            <button type="button" key={piece} className="puzzle__piece"
              aria-label={`Brikke ${piece + 1}, plass ${i + 1}${locked ? ", riktig" : ""}`}
              aria-pressed={selected === i} disabled={locked}
              style={{
                width: 100 / columns + "%", height: 100 / rows + "%",
                transform: `translate(${i % columns * 100}%, ${Math.floor(i / columns) * 100}%)`
              }}
              onPointerDown={event => startDrag(event, i)}
              onPointerMove={moveDrag} onPointerUp={drop} onPointerCancel={drop}
              onClick={event => {
                // A drop can also dispatch a click. Keyboard clicks have no pointer detail.
                if (event.detail && drag.current?.moving) return;
                if (selected === undefined) setSelected(i);
                else swap(selected, i);
              }}>
              <svg viewBox={viewBox} aria-hidden style={{ transform: locked ? "none" : looseTransform(pieces, i) }}>
                <defs>
                  <clipPath id={`cut-${piece}`}><path d={outline} /></clipPath>
                </defs>
                <image href={photo} width={columns * 100} height={rows * 100}
                  preserveAspectRatio="none" clipPath={`url(#cut-${piece})`} />
                <path d={outline} fill="none" vectorEffect="non-scaling-stroke" />
              </svg>
              {locked && <span aria-hidden>✓</span>}
            </button>
          );
        })}
      </div>
      {!solved && (
        <div className="puzzle__info" role="status">
          <strong>{correct} av {count} på plass</strong>
        </div>
      )}
      {solved ? (
        <button type="button" className="puzzle__again" onClick={() => {
          setBack(false);
          setPreview(false);
          setPieces(shuffle());
        }}>Legg på nytt</button>
      ) : (
        <button type="button" className="visit__action" onClick={() => {
          setSelected(undefined);
          setPreview(!preview);
        }}>{preview ? "Vis brikkene" : "Se hele bildet"}</button>
      )}
    </>
  );
}
