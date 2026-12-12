import { useEffect, useRef, useState } from "react";
import { windUp } from "./melody";
import "./music-box.css";

function WoodenBox({ playing }: { playing: boolean }) {
  return (
    <svg className="music-box" data-playing={playing} viewBox="0 0 236 168" aria-hidden>
      <defs>
        <linearGradient id="brass" x2="0" y2="1">
          <stop stopColor="#fff7ae" />
          <stop offset=".52" stopColor="#ffcb61" />
          <stop offset="1" stopColor="#bd5b1d" />
        </linearGradient>
        <linearGradient id="walnut" x2="0" y2="1">
          <stop stopColor="#602639" />
          <stop offset=".52" stopColor="#aa4c34" />
          <stop offset="1" stopColor="#5d2237" />
        </linearGradient>
        <radialGradient id="velvet">
          <stop stopColor="#fb964d" />
          <stop offset=".56" stopColor="#b2353d" />
          <stop offset="1" stopColor="#5a1734" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="157" rx="87" ry="7" fill="#0b0c25" opacity=".55" />
      <g stroke="#35152a" strokeWidth="3">
        <rect x="49" y="145" width="16" height="13" rx="6" fill="url(#brass)" />
        <rect x="155" y="145" width="16" height="13" rx="6" fill="url(#brass)" />
        <rect x="39" y="104" width="142" height="46" rx="3" fill="url(#walnut)" />
        <path d="M39 107 51 83H169L181 107V112H39Z" fill="url(#brass)" />
        <path d="M47 104 55 87H165L173 104Z" fill="#83253b" />
      </g>
      <g className="music-box__lid">
        <path d="M51 83 42 14Q110 1 178 14L169 83Z" fill="url(#walnut)" stroke="#39192c" strokeWidth="3" />
        <path d="M56 79 48 19Q110 7 172 19L164 79Z" fill="url(#velvet)" stroke="url(#brass)" strokeWidth="4" />
        <circle cx="110" cy="56" r="34" fill="none" stroke="#ffca65" strokeWidth="2" strokeDasharray="2 4" />
        <path d="M65 33V45M59 39H71M155 33V45M149 39H161" stroke="#ffdb86" strokeWidth="2" />
      </g>
      <ellipse cx="110" cy="96" rx="32" ry="6" fill="#431831" />
      <g className="music-box__lift">
        <ellipse cx="110" cy="94" rx="29" ry="5" fill="url(#brass)" stroke="#67322a" strokeWidth="2" />
        <g className="music-box__figure" stroke="#28182c" strokeWidth="2" strokeLinejoin="round">
          <path d="M104 70V90H99V93H109L110 74 112 93H121V90H117V70Z" fill="#20223c" />
          <path d="M102 51 95 56 91 69 96 72 101 62 100 77 110 72 120 77 119 61 132 66 134 61 119 52Z" fill="#282340" />
          <path d="M104 51 110 67 117 51Z" fill="#fff2cf" />
          <path d="M105 52 115 56V52L105 56Z" fill="#d53234" stroke="#ac292b" />
          <path d="M99 33H121V43Q110 60 99 43Z" fill="#ffbc77" />
          <path d="M106 40V43M114 40V43M108 46Q110 48 113 46" fill="none" strokeLinecap="round" />
          <path d="M102 31 100 18H120L118 31H126V35H94V31Z" fill="#222339" />
          <path d="M102 28H118" stroke="#d7493f" strokeWidth="3" />
          <circle cx="93" cy="73" r="3.5" fill="#ffcf92" />
          <circle cx="136" cy="61" r="3.5" fill="#ffcf92" />
          <path d="M109 60V71" stroke="#ffe18c" strokeDasharray="2 3" />
        </g>
      </g>
      <g fill="none" stroke="url(#brass)" strokeWidth="3">
        <path d="M42 115H178M42 144H178M49 115V144M171 115V144" />
        <path d="M94 130Q83 119 76 129T60 129M126 130Q137 119 144 129T160 129" />
        <path d="M181 129H200" stroke="#ffcd69" strokeWidth="5" />
        <g className="music-box__key" strokeWidth="5">
          <path d="M200 129C186 116 209 108 209 121Q209 127 200 129C186 142 209 150 209 137Q209 131 200 129Z" />
        </g>
      </g>
      <path d="M110 139 100 129V123H107L110 126 113 123H120V129Z" fill="url(#brass)" />
      <g className="music-box__notes" fill="#ffe19b">
        <path d="M24 69V46L38 42V62H35V49L27 51V69Z" />
        <ellipse cx="22" cy="69" rx="5" ry="4" />
        <ellipse cx="33" cy="62" rx="5" ry="4" />
        <path d="M197 74V51Q198 56 207 57L209 63 200 60V74Z" />
        <ellipse cx="195" cy="74" rx="5" ry="4" />
      </g>
    </svg>
  );
}

export function MusicBox() {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const stop = useRef<() => void>();
  useEffect(() => () => stop.current?.(), []);

  function toggle() {
    if (playing) {
      stop.current?.();
      setPlaying(false);
      return;
    }
    try {
      stop.current = windUp(() => setPlaying(false));
      setPlaying(true);
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <p className="visit__label">Spilledåsen</p>
      <WoodenBox playing={playing} />
      <h2 id="visit-title" lang="en">Reasons Why I Love You</h2>
      <blockquote lang="en">“I wish I could watch the first <em>Dune</em> again, just so I could sit next to her.”</blockquote>
      {failed ? <p role="status">Kunne ikke spille melodien i denne nettleseren.</p> :
        <button type="button" className="visit__action" onClick={toggle}>
          {playing ? "Stopp melodien" : "Trekk opp spilledåsen"}
        </button>}
    </>
  );
}
