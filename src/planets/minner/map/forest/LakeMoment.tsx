import { personalize } from "../../../../app/profile";
import { useEffect, useRef, useState } from "react";
import { Handwriting } from "./Handwriting";
import { CassetteRadio } from "./CassetteRadio";
import { bag } from "./carrotBag";
import { useGameSave } from "../../../../shared/storage/gameSave";
import { lakeHeight } from "./lake";
import "./lakeMoment.css";

const snacks: [string, number][] = [
  ["Potetgull", 3490], ["Smågodt", 4990], ["Is", 2990], ["Lion", 1890], ["Biller", 2490],
  ["Fanta Exotic", 2790], ["Urge", 2790], ["Pepsi", 2790], ["Solo", 2790]
];
const price = (ore: number) => (ore / 100).toFixed(2).replace(".", ",");
const total = snacks.reduce((sum, [, ore]) => sum + ore, 0);
const first = "I'd walk a thousand";
const second = "miles with you.";
const last = "But SPAR is closer. ♡";

function Receipt({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const sheet = dialog.current!;
    sheet.showModal();
    return () => sheet.close();
  }, []);
  return (
    <dialog ref={dialog} aria-label="Kvittering fra SPAR" className="hike-receipt"
      onKeyDown={event => event.stopPropagation()} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <article>
        <button type="button" aria-label="Lukk kvitteringen" onClick={close}>×</button>
        <h2>
          <svg viewBox="0 0 40 40" aria-hidden>
            <circle cx="20" cy="20" r="18" stroke="currentColor" fill="none" strokeWidth="2.5" />
            <path d="M20 4 12 17H15L8 25H13L6 31H18V38H22V31H34L27 25H32L25 17H28Z" fill="currentColor" />
          </svg>
          SPAR
        </h2>
        <table aria-label="Varer og priser">
          <tbody>
            {snacks.map(([name, ore]) => <tr key={name}><th scope="row">{name}</th><td>{price(ore)}</td></tr>)}
          </tbody>
          <tfoot><tr><th scope="row">Totalt</th><td>{price(total)}</td></tr></tfoot>
        </table>
        <p>Takk for handelen!</p>
        <div className="hike-receipt__barcode" aria-hidden />
        <div className="hike-receipt__ink" lang="en">
          <span className="winter__voice">{first} {second} {last}</span>
          <Handwriting text={first} delay={2} duration={1.35} />
          <Handwriting text={second} delay={3.44} duration={1.1} />
          <Handwriting text={last} delay={4.95} duration={1.65} />
        </div>
      </article>
    </dialog>
  );
}

export function LakeMoment({ seated, paused, open, close, take }: {
  take: () => void; seated: boolean; paused: boolean; open: () => void; close: () => void;
}) {
  const { carrot } = useGameSave().minner;
  const [reading, setReading] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  return (
    <>
      <div className="hike-moment" data-paused={paused || reading || hidden || undefined}>
        <CassetteRadio seated={seated} />
        <button type="button" className="hike-carrots" aria-label="Ta en gulrot fra posen"
          disabled={!seated || carrot !== "bag"} onClick={take}
          style={{ left: `calc(50% + ${bag.x / lakeHeight * 100}dvh * var(--bench-zoom))`,
            top: `calc(var(--bench-y) + ${bag.y / lakeHeight * 100}dvh * var(--bench-zoom))` }} />
        <span className="winter__voice" role="status">{seated && carrot === "carried" ? personalize("Freia har en gulrot i munnen.") : ""}</span>
        <button type="button" className="hike-slip" aria-label="Åpne lappen på benken" aria-haspopup="dialog"
          disabled={!seated} style={{ top: "var(--bench-y)", left: `calc(50% + ${32 / lakeHeight * 100}dvh * var(--bench-zoom))` }}
          onClick={() => { open(); setReading(true); }}>
          <svg viewBox="0 0 22 16" aria-hidden>
            <path fill="#231936" d="M0 3H21V16H0Z"/>
            <path fill="#c5986c" d="M1 1H20V15H1Z"/>
            <path fill="#fff3ce" d="M1 1H20V13H1Z"/>
            <path stroke="#887665" d="M4 4H13M4 6H17M4 8H16M4 10H9"/>
            <path className="hike-slip__corner" fill="#e0ba84" d="M20 7V14H13Z"/>
            <path className="hike-slip__corner" fill="white" d="M20 7H13V13Z"/>
          </svg>
        </button>
      </div>
      {reading && <Receipt close={() => { setReading(false); close(); }} />}
    </>
  );
}
