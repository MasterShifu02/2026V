import { useLayoutEffect, useRef, useState } from "react";
import { updateSave, useGameSave, useSaveStatus } from "../../../shared/storage/gameSave";
import { useMapSounds } from "../map/useMapSounds";
import "./tree-star.css";

const question = "Hvor går vårt neste eventyr?";

function GoldStar({ answer, engraved }: { answer: string; engraved: boolean }) {
  const inscription = useRef<HTMLSpanElement>(null);

  // Keep the inscription between the compass and heart, including long place names.
  useLayoutEffect(() => {
    const text = inscription.current!;
    const area = text.parentElement!;
    function fit() {
      if (!area.clientWidth) return;
      const width = area.clientWidth;
      let size = width * 0.19;
      text.style.overflowWrap = "normal";
      text.style.fontSize = size + "px";
      while (size > 6 && (text.scrollWidth > width || text.offsetHeight > area.clientHeight)) {
        if (size < width * 0.12) text.style.overflowWrap = "anywhere";
        size -= 1;
        text.style.fontSize = size + "px";
      }
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    return () => observer.disconnect();
  }, [answer]);

  return (
    <div className="gold-star" data-engraved={engraved}>
      <svg viewBox="0 0 400 370" aria-hidden>
        <defs>
          <path id="star-cut" d="M196 10Q200 2 204 10L260 119 382 138Q391 139 385 146L297 233 317 355Q318 364 310 360L200 303 90 360Q82 364 83 355L103 233 15 146Q9 139 18 138L140 119Z" />
          <linearGradient id="star-rim" x2=".65" y2="1">
            <stop stopColor="#b45b20" /><stop offset=".32" stopColor="#fff5bc" />
            <stop offset=".5" stopColor="#d3852c" /><stop offset=".68" stopColor="#7b3513" />
            <stop offset=".86" stopColor="#ffdd78" /><stop offset="1" stopColor="#ad5518" />
          </linearGradient>
          <linearGradient id="star-face" x1="0" y1=".25" x2="1" y2=".79">
            <stop stopColor="#bd6b24" /><stop offset=".22" stopColor="#ffd677" />
            <stop offset=".38" stopColor="#ffedab" /><stop offset=".59" stopColor="#efb656" />
            <stop offset=".81" stopColor="#ffda7e" /><stop offset="1" stopColor="#b96018" />
          </linearGradient>
          <pattern id="star-grain" width="7" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
            <path d="M0 1H7M2 3H6" stroke="#884006" strokeOpacity=".12" strokeWidth=".6" />
          </pattern>
          <g id="star-filigree">
            <path d="M200 71l4 30 10-6-6 10 21 4-21 4 6 10-10-6-4 25-4-25-10 6 6-10-21-4 21-4-6-10 10 6Z" />
            <circle cx="200" cy="109" r="17" fill="none" stroke="currentColor" />
            <path d="M200 277C176 261 196 253 200 264C204 253 224 261 200 277Z" />
            <path d="M148 253L185 266 169 263ZM252 253L215 266 231 263Z" />
            <path d="M57 155l34 4-10 4-2 8Zm286 0-34 4 10 4 2 8ZM111 322l5-31 4 11 10 1Zm178 0-5-31-4 11-10 1Z" />
          </g>
        </defs>
        <use href="#star-cut" transform="translate(0 4)" fill="#803c16" stroke="#602c14" strokeWidth="3" />
        <use href="#star-cut" fill="url(#star-rim)" stroke="#fff3af" strokeWidth="2" />
        <g transform="translate(200 200) scale(.94) translate(-200 -200)">
          <use href="#star-cut" fill="url(#star-face)" stroke="#8b461d" strokeWidth="2" />
          <use href="#star-cut" fill="url(#star-grain)" />
          <use href="#star-cut" transform="translate(12 12) scale(.94)" fill="none" stroke="#9b4f19" strokeWidth="1.5" />
          <use href="#star-cut" transform="translate(12 13.5) scale(.94)" fill="none" stroke="#fff4bd" />
        </g>
        <use href="#star-filigree" transform="translate(0 1.5)" color="#fff5c4" fill="currentColor" />
        <use href="#star-filigree" color="#915118" fill="currentColor" />
      </svg>
      <div className="gold-star__area">
        <span ref={inscription} dir="auto">{answer}</span>
      </div>
    </div>
  );
}

export function TreeStar() {
  const { engraving } = useGameSave().minner;
  const [draft, setDraft] = useState<string>();
  const editing = draft !== undefined || !engraving;
  const answer = (draft ?? engraving).trim().replace(/\s+/g, " ");
  const sound = useMapSounds();
  const status = useSaveStatus();

  return (
    <div className="tree-star">
      <GoldStar answer={answer} engraved={!editing} />
      <h2 id="visit-title">{question}</h2>
      {editing ? (
        <form onSubmit={event => {
          event.preventDefault();
          if (!answer) return;
          updateSave({ minner: { engraving: answer } });
          setDraft(undefined);
          sound("reveal");
        }}>
          <input aria-labelledby="visit-title" maxLength={28} placeholder="Ditt svar" autoComplete="off"
            autoFocus={draft !== undefined} value={draft ?? ""} onChange={event => setDraft(event.target.value)} />
          <button className="visit__action" type="submit" disabled={!answer}>Graver</button>
        </form>
      ) : (
        <>
          <span className="winter__voice" role="status">I stjernen står det «{engraving}».</span>
          <button className="tree-star__edit" type="button" onClick={() => setDraft(engraving)}>Endre gravering</button>
        </>
      )}
      {(status === "temporary" || status === "unreadable") && (
        <p role="alert">Graveringen er bare synlig i denne fanen.</p>
      )}
    </div>
  );
}
