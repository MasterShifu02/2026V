import { personalize } from "../../../../../app/profile";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getSave, updateSave } from "../../../../../shared/storage/gameSave";
import manuscript from "../../../dagbok.txt?raw";
import { Sketch } from "./Sketch";
import "./journal.css";

function readPage(text: string) {
  const drawing = /^\[([^\]]+)\]$/m;
  const entries = text.replace(drawing, "").trim().split(/(?=^Dag \d+)/m).map(entry => {
    const [title, ...lines] = entry.split("\n");
    return {
      title: title.trim(),
      day: Number(title.slice(4)),
      paragraphs: lines.join("\n").trim().split(/\n\s*\n/)
    };
  });
  return { entries, sketch: text.match(drawing)?.[1] };
}

const pages = personalize(manuscript).replace(/\r/g, "").replace(/^\/\/.*$/gm, "")
  .split(/^---[ \t]*$/m).filter(page => page.trim()).map(readPage);

function Paper({ index }: { index: number }) {
  const page = pages[index];
  return (
    <section className="journal__paper" aria-label={page && "Side " + (index + 1)}
      aria-hidden={!page} data-frost={page?.sketch === "pote" || page?.sketch === "gave-og-pote" || undefined}>
      {page && <>
        <div className="journal__writing">
          {page.entries.map(entry => (
            <article key={entry.day}>
              <h2>{entry.title}</h2>
              {entry.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </article>
          ))}
          {page.sketch && <Sketch name={page.sketch} />}
        </div>
        <span className="journal__number" aria-hidden="true">{index + 1}</span>
      </>}
    </section>
  );
}

type Props = { close: () => void; turn: () => void };

export function Journal({ close, turn }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number }>();
  const [wide] = useState(() => matchMedia("(min-width: 760px) and (min-aspect-ratio: 6/5)"));
  const [count, setCount] = useState(wide.matches ? 2 : 1);
  const [direction, setDirection] = useState<"next" | "prev">();
  // A day survives inserting or rearranging pages, including switching to portrait.
  const [index, setIndex] = useState(() => {
    const bookmark = getSave().minner.journalDay;
    return Math.max(0, pages.findIndex(page => page.entries.some(entry => entry.day === bookmark)));
  });
  const first = index - index % count;

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const resize = () => {
      setDirection(undefined);
      setCount(wide.matches ? 2 : 1);
    };
    wide.addEventListener("change", resize);
    return () => {
      wide.removeEventListener("change", resize);
      element.close();
    };
  }, [wide]);

  function flip(step: number) {
    const next = first + step * count;
    if (!pages[next]) return;
    setDirection(step > 0 ? "next" : "prev");
    setIndex(next);
    turn();
    const day = pages[next].entries[0].day;
    if (Number.isSafeInteger(day) && day >= 0) updateSave({ minner: { journalDay: day } });
  }

  // A corner button disappears at the end of the book and can lose focus.
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      if (!event.repeat) flip(event.key === "ArrowLeft" ? -1 : 1);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  return (
    <dialog className="journal" ref={dialog} aria-label={personalize("Adis dagbok")} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="journal__book" data-spread={count === 2 || undefined}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          swipe.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerCancel={() => { swipe.current = undefined; }}
        onPointerUp={event => {
          if (!event.isPrimary || !swipe.current) return;
          const dx = event.clientX - swipe.current.x;
          const dy = event.clientY - swipe.current.y;
          swipe.current = undefined;
          if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) flip(dx < 0 ? 1 : -1);
        }}>
        <div className="journal__leaves" aria-live="polite" aria-atomic="true" data-turn={direction}>
          <Paper key={first} index={first} />
          {count === 2 && <Paper key={first + 1} index={first + 1} />}
        </div>
        <span className="journal__ribbon" aria-hidden="true" />
        {first > 0 && <button type="button" className="journal__prev" aria-label="Forrige side" onClick={() => flip(-1)} />}
        {first + count < pages.length && <button type="button" className="journal__next" aria-label="Neste side" onClick={() => flip(1)} />}
      </div>
      <button type="button" className="journal__close" aria-label="Lukk dagboken" onClick={close}>×</button>
    </dialog>
  );
}
