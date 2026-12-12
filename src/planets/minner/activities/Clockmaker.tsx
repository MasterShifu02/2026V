import type { CSSProperties } from "react";
import { phraseSeconds } from "./melody";
import "./clockmaker.css";

// Painted wood with the amber light coming from the rose side of Adi.png.
function Finishes() {
  return (
    <defs>
      <linearGradient id="adi-navy" x2="1" y2=".25">
        <stop stopColor="#0d1734" />
        <stop offset=".32" stopColor="#1c3f77" />
        <stop offset=".65" stopColor="#112449" />
        <stop offset=".94" stopColor="#334676" />
        <stop offset="1" stopColor="#967076" />
      </linearGradient>
      <linearGradient id="adi-silk" x2=".7" y2="1">
        <stop stopColor="#5b80b9" />
        <stop offset=".42" stopColor="#244880" />
        <stop offset="1" stopColor="#0a122a" />
      </linearGradient>
      <linearGradient id="adi-brass" x2=".3" y2="1">
        <stop stopColor="#ab5420" />
        <stop offset=".38" stopColor="#fff5ac" />
        <stop offset=".72" stopColor="#e89935" />
        <stop offset="1" stopColor="#783417" />
      </linearGradient>
      <linearGradient id="adi-steel" x2="0" y2="1">
        <stop stopColor="#f0d4a6" />
        <stop offset=".28" stopColor="#7f91aa" />
        <stop offset=".57" stopColor="#28364a" />
        <stop offset="1" stopColor="#0e1025" />
      </linearGradient>
      <radialGradient id="adi-maple" cx=".62" cy=".46" r=".66">
        <stop stopColor="#ffe4b7" />
        <stop offset=".59" stopColor="#ffc38b" />
        <stop offset=".87" stopColor="#d88055" />
        <stop offset="1" stopColor="#8e3c2d" />
      </radialGradient>
      <linearGradient id="adi-hair" x2=".86" y2="-.26" y1=".9">
        <stop stopColor="#50322d" />
        <stop offset=".26" stopColor="#875035" />
        <stop offset=".56" stopColor="#bb8146" />
        <stop offset=".77" stopColor="#f7c679" />
        <stop offset="1" stopColor="#fff2aa" />
      </linearGradient>
      <linearGradient id="adi-petal" x2=".22" y2="1">
        <stop stopColor="#ff9276" />
        <stop offset=".29" stopColor="#ff303f" />
        <stop offset=".68" stopColor="#c4072a" />
        <stop offset="1" stopColor="#680828" />
      </linearGradient>
    </defs>
  );
}

function Portrait() {
  return (
    <g className="clockmaker__head" stroke="#54251f" strokeWidth="2.2">
      <path fill="#743a20" d="M65 60Q48 37 65 24L115 18Q146 24 134 58L124 74 75 75Z" />
      <g fill="url(#adi-maple)">
        <path d="M71 55C54 43 54 72 71 69M129 55C144 43 146 68 130 68" />
        <path d="M66 45Q67 20 103 21T135 48L133 61Q132 75 114 82Q103 87 90 82Q68 75 67 63Z" />
      </g>
      <path d="M63 58Q65 55 67 62M135 55Q138 54 138 59" fill="none" stroke="#ae5035" />
      <path d="M78 38Q94 51 122 35L132 49 135 31 87 21 68 28 68 55Z" fill="#b35029" stroke="none" opacity=".32" />
      <path d="M132 44Q136 72 115 79" stroke="#ffeeb0" strokeWidth="3" fill="none" />
      <g className="clockmaker__expression">
        <path d="M80 49Q86 45 94 49M114 48Q121 44 126 48" stroke="#804122" strokeWidth="3.6" fill="none" />
        <g stroke="none">
          <ellipse cx="82" cy="66" rx="7" ry="3.6" fill="#f27154" opacity=".62" />
          <ellipse cx="123" cy="65" rx="6" ry="3.3" fill="#f27154" opacity=".62" />
          <g className="clockmaker__eyes">
            {[89, 119].map(x => (
              <g key={x}>
                <ellipse cx={x} cy="57.5" rx="4.5" ry="6" fill="#20192b" />
                <path d={`M${x - 3} 59q3 4 6 0q-3 7-6 0`} fill="#73a9c1" />
                <circle cx={x + 1.4} cy="55" r="1.75" fill="#fff9df" />
              </g>
            ))}
          </g>
        </g>
        <path d="M104 60 107 64 103 65" fill="#f7a36d" stroke="#d17a4c" strokeWidth="1.6" />
        <path d="M97 70Q104 76 112 69" stroke="#84322a" strokeWidth="2.7" fill="none" />
      </g>
      {/* Swept fringe, carved in overlapping locks with a warm rim on the right. */}
      <path fill="url(#adi-hair)" stroke="#61301e"
        d="M69 59Q59 52 60 40L54 42Q57 31 62 27L56 28Q66 12 83 12L78 8Q94 5 106 9Q113 4 127 9L123 12Q134 13 141 26L136 25Q142 36 134 52Q130 38 121 31Q111 39 91 40L98 34Q85 35 75 45L77 39Q71 43 69 59Z" />
      <g fill="none">
        <path d="M64 36Q77 19 105 22M69 30Q82 14 104 18M109 26Q123 14 135 30" stroke="#84451f" opacity=".75" />
        <path d="M64 33Q86 8 115 22M113 15Q131 11 137 34" stroke="#ffde95" strokeWidth="2.6" />
        <path d="M84 19Q97 14 106 18M111 11Q119 8 125 10M128 17Q141 24 137 38" stroke="#fff2b7" />
      </g>
      <path d="M115 24Q103 29 87 27Q97 29 82 41Q105 32 115 24" fill="#a96332" stroke="none" />
      <path d="M83 32Q95 25 106 26M126 22Q132 26 133 34M67 40 74 33" fill="none" stroke="#f2b666" strokeWidth="1.9" />
    </g>
  );
}

function Tailcoat() {
  return (
    <g>
      <path fill="url(#adi-navy)" d="M88 77 69 87 75 120 65 156 89 147 100 136 114 147 137 157 126 115 130 87 111 77Z" />
      <path fill="url(#adi-silk)" d="M82 84H119L114 133 101 140 86 134Z" />
      <path fill="#fff6e8" d="M84 81 100 76 117 81 111 101 101 113 90 103Z" />
      <path fill="url(#adi-silk)" d="M94 87H108L104 94 107 108 101 115 96 108 98 94Z" strokeWidth="1.5" />
      <path d="M85 82 91 96 100 87 110 95 117 81" fill="#e4edff" stroke="#98a8c5" strokeWidth="1.7" />
      <path d="M119 89 110 106 89 124" fill="none" stroke="#cad9f2" />
      <path d="M88 79 76 88 82 91 72 90 91 132 88 103ZM112 79 124 88 118 91 128 90 111 132 114 104Z"
        fill="url(#adi-navy)" stroke="#f0f4ff" strokeWidth="2.8" />
      <path d="M80 122 74 146M122 118 129 147" fill="none" stroke="#5572a1" />
      <path d="M108 121Q108 138 86 124" fill="none" stroke="#edb94c" strokeDasharray="1 2.6" strokeWidth="2.6" />
      <g fill="url(#adi-brass)" stroke="#573323" strokeWidth="1.25">
        <circle cx="108" cy="120" r="3.1" />
        <circle cx="87" cy="116" r="2.8" />
        <circle cx="87" cy="124" r="6.5" />
        <circle cx="87" cy="124" r="4.2" fill="#fff3b7" />
        <path d="M87 121V124L90 125" fill="none" />
      </g>
    </g>
  );
}

function SalutingArm() {
  return (
    <g className="clockmaker__sleeve">
      <path d="M76 85Q63 83 59 96L49 119Q49 132 66 128L79 103" fill="url(#adi-navy)" />
      <path d="M64 94 54 116" stroke="#4f78ac" fill="none" />
      <g className="clockmaker__forearm">
        <path d="M65 116 83 134 71 148 51 128Q44 119 55 114" fill="url(#adi-silk)" />
        <path d="M66 143 78 130M70 147 82 134 86 138 74 151Z" fill="#fff6e8" stroke="#cddef7" />
        <path d="M77 148Q76 140 85 137Q93 135 95 141L92 142Q104 150 95 156Q87 161 77 148Z"
          fill="url(#adi-maple)" stroke="#693225" />
        <path d="M92 142 88 141M97 153 92 149M94 156 89 152" fill="none" stroke="#bf6544" strokeWidth="1.4" />
      </g>
    </g>
  );
}

function Rose() {
  return (
    <g>
      <path d="M93 147Q143 132 169 89" stroke="#18291f" strokeWidth="5" fill="none" />
      <path d="M93 147Q143 132 169 89" stroke="#8fac43" strokeWidth="2.3" fill="none" />
      <path d="M150 116Q150 99 140 96Q134 112 150 116M154 111Q166 99 181 106Q172 118 154 111"
        fill="#4e9744" stroke="#112c1f" />
      <path d="M143 103 150 116M154 111 173 107" stroke="#c6d660" fill="none" strokeWidth="1.4" />
      <g transform="rotate(26 171 84)" stroke="#790b29" strokeWidth="1.8">
        <path d="M171 102 152 93 160 90 157 82 182 87 190 91Z" fill="#498739" stroke="#173622" />
        <path fill="url(#adi-petal)" d="M171 101Q152 98 151 80Q150 74 158 74Q156 65 168 68Q180 60 185 73Q197 74 188 91Q184 100 171 101Z" />
        <path d="M157 75Q168 69 176 82Q171 85 163 81Q161 88 176 91Q191 86 184 74Q177 70 170 74" fill="#aa0628" />
        <path d="M154 79Q168 80 177 98Q155 98 154 79ZM168 96Q170 83 191 76Q190 90 178 97Z"
          fill="url(#adi-petal)" stroke="#920825" />
        <path d="M152 78Q164 79 171 88M173 85Q183 77 190 77M164 73Q173 69 177 77" stroke="#ff927a" fill="none" />
        <path d="M174 68Q182 65 185 72M190 80 187 89" stroke="#ffdf96" fill="none" strokeWidth="2.8" />
      </g>
    </g>
  );
}

function RoseArm() {
  return (
    <g className="clockmaker__offer">
      <path d="M125 85Q137 84 141 98L152 119Q156 128 141 136L126 118 123 103" fill="url(#adi-navy)" />
      <path d="M134 90 149 117" fill="none" stroke="#ffc87f" strokeWidth="2.4" />
      <g className="clockmaker__wrist">
        <path d="M138 108Q155 114 151 129L143 137 134 133Z" fill="#fff5df" />
        <path d="M136 110Q153 117 145 135L130 133 129 114Z" fill="url(#adi-brass)" />
        <Rose />
        <g fill="url(#adi-steel)" stroke="#241827" strokeWidth="1.6">
          {[0, 1, 2, 3].map(i => (
            <g key={i} transform={`translate(${i < 3 ? 0 : 2} ${i * 5.3}) rotate(-9 137 115)`}>
              <rect x="126" y="112" width={i === 3 ? 14 : 18} height="6" rx="3" />
              <path d="M134 113V117M140 113V117" stroke="#dfa24a" />
            </g>
          ))}
          <path d="M145 122Q149 115 137 109Q131 107 131 113L139 121Z" stroke="#e6ac5b" />
        </g>
      </g>
    </g>
  );
}

function Petals() {
  return (
    <g className="clockmaker__petals" fill="url(#adi-petal)" stroke="#ff9c6f" strokeWidth=".9">
      <path d="M-9-2Q-3-8 0-5Q5-8 9-3Q6 4-2 6Q-6 4-9-2Z" />
      <path d="M-6-5Q6-4 7 5Q-5 9-6-5Z" />
      <path d="M-8 3Q-6-8-1-5Q6-7 8 3Q1 8-8 3Z" />
    </g>
  );
}

export function Clockmaker() {
  return (
    <svg className="clockmaker" viewBox="0 0 200 200" role="img" aria-label="Adi i blå dress med en rød rose i metallhånden"
      style={{ "--phrase": phraseSeconds + "s" } as CSSProperties}>
      <Finishes />
      <Petals />
      <ellipse cx="100" cy="188" rx="41" ry="7" fill="#39091a" opacity=".68" />
      <g fill="url(#adi-navy)" stroke="#0b1026" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 132H120L123 179H105L100 147 95 179H77Z" />
        <path d="M83 151 80 171M116 151 119 171" stroke="#4e6795" fill="none" />
        <path d="M78 176H95V188H64Q62 181 78 176M105 176H122Q138 181 136 188H105Z" fill="#151529" />
        <path d="M65 187H94M106 187H135" stroke="#eab964" />
        <path d="M70 182 77 180M129 182 122 180" stroke="#8a94b1" />
        <g className="clockmaker__bow">
          <Tailcoat />
          <RoseArm />
          <SalutingArm />
          <Portrait />
        </g>
      </g>
      <g className="clockmaker__heart">
        <path d="M173 51C139 31 165 16 173 31C181 16 207 31 173 51Z" fill="url(#adi-petal)" stroke="#ffdc91" strokeWidth="2.6" />
        <path d="M163 32Q164 28 168 30" fill="none" stroke="#ffead0" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
