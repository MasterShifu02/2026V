import { LooseKey } from "./KeyBow";
import "./house-key.css";

function Stocking() {
  return (
    <svg className="house-key__sock" viewBox="0 0 100 112" aria-hidden>
      <defs>
        <linearGradient id="knit" x2="1" y2=".2">
          <stop stopColor="#7c1126" />
          <stop offset=".5" stopColor="#ea443c" />
          <stop offset="1" stopColor="#991332" />
        </linearGradient>
      </defs>
      <g transform="rotate(10 50 60)" strokeLinejoin="round">
        <path d="M73 18C82-6 94 14 78 20" fill="none" stroke="#e3ab56" strokeWidth="4" />
        <path d="M37 23H81V78Q81 92 65 97L32 106C6 111 0 81 17 73L37 65Z"
          fill="url(#knit)" stroke="#501022" strokeWidth="3" />
        <path d="M38 34H80M38 58H80" stroke="#ffc377" strokeWidth="3" />
        <path d="M59 37V55M50 46H68M53 40L65 52M65 40L53 52M42 46H45M73 46H76"
          stroke="#ffe7ae" strokeWidth="3" strokeLinecap="round" />
        <path d="M81 67Q57 68 64 97Q84 92 81 67M17 73Q36 77 30 105C7 109 0 82 17 73"
          fill="#ffe5b4" />
        <rect x="32" y="13" width="54" height="17" rx="6" fill="#fff1d7" stroke="#d4915d" strokeWidth="2" />
        <path d="M40 16V26M48 16V26M56 16V26M64 16V26M72 16V26M80 16V26"
          stroke="#eac49c" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function HouseKey({ unlocked, goToBox }: { unlocked: boolean; goToBox: () => void }) {
  return (
    <button type="button" className="house-key" aria-labelledby="house-key-action"
      aria-describedby="house-key-note" onClick={goToBox}>
      <span className="house-key__find">
        <Stocking />
        {!unlocked && <LooseKey />}
      </span>
      <span>
        <span id="house-key-note" role="status">
          {unlocked ? "Spilledåsen er låst opp" : "Freia fant nøkkelen i Adis favorittsokk!"}
        </span>
        <span id="house-key-action">Gå til spilledåsen <span aria-hidden>→</span></span>
      </span>
    </button>
  );
}
