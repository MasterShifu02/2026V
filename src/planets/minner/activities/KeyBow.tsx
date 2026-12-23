// Both the loose key and the winding mechanism use this handle, centered at (72, 72).
export function KeyBow() {
  return (
    <g fill="none" stroke="url(#key-gold)">
      <defs>
        <linearGradient id="key-gold" x1="0" x2=".3" y1="0" y2="1">
          <stop stopColor="#ffefa9" />
          <stop offset=".22" stopColor="#d68427" />
          <stop offset=".48" stopColor="#fff5bf" />
          <stop offset=".68" stopColor="#f6b549" />
          <stop offset="1" stopColor="#99511c" />
        </linearGradient>
        <radialGradient id="key-garnet" cx=".35" cy=".25" r=".8">
          <stop stopColor="#ffba8a" />
          <stop offset=".42" stopColor="#c82728" />
          <stop offset="1" stopColor="#47091a" />
        </radialGradient>
        <path id="key-handle" d="M72 72C50 72 43 47 28 55C18 60 18 84 28 89C43 97 50 72 72 72S101 47 116 55C126 60 126 84 116 89C101 97 94 72 72 72Z" />
      </defs>
      <use href="#key-handle" stroke="#280f0a" strokeWidth="17" />
      <use href="#key-handle" strokeWidth="13" />
      <use href="#key-handle" stroke="#fff2b9" strokeWidth="2" transform="translate(0 -3)" opacity=".8" />
      <circle cx="72" cy="72" r="17" fill="#54230c" strokeWidth="6" />
      <circle cx="72" cy="72" r="12" fill="url(#key-garnet)" stroke="#fdca6d" strokeWidth="2" />
    </g>
  );
}

export function LooseKey() {
  return (
    <svg className="loose-key" viewBox="0 0 180 116" aria-hidden>
      <defs>
        <linearGradient id="key-shaft" x2="0" y2="1">
          <stop stopColor="#d17a2f" />
          <stop offset=".28" stopColor="#fff7bb" />
          <stop offset=".6" stopColor="#f3ac43" />
          <stop offset="1" stopColor="#6d2d0a" />
        </linearGradient>
      </defs>
      <g transform="translate(43 64) rotate(-18)" fill="url(#key-shaft)" stroke="#5c230c" strokeWidth="2">
        <rect x="0" y="-8" width="118" height="16" rx="3" />
        <rect x="19" y="-13" width="10" height="26" rx="4" />
        <rect x="30" y="-11" width="6" height="22" rx="3" />
        <rect x="92" y="-11" width="7" height="22" rx="3" />
        <rect x="99" y="-10" width="21" height="20" rx="4" />
        <ellipse cx="119" rx="4" ry="9" fill="#481d10" stroke="#ffe4a0" />
        <g transform="rotate(90) scale(.86) translate(-72 -72)">
          <KeyBow />
        </g>
      </g>
      <path className="loose-key__glint" d="M64 2 67 16 81 19 67 22 64 36 61 22 47 19 61 16Z" fill="#fff7c0" />
    </svg>
  );
}
