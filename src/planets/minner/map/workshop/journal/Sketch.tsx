import { useId } from "react";

// In the luminance mask, black erases overlapping strokes to reveal the actual page.
const paper = "black";

function Gear({ teeth }: { teeth: number }) {
  const angle = 360 / teeth;
  return <>
    {Array.from({ length: teeth }, (_, i) =>
      <path key={i} transform={"rotate(" + angle * i + ")"} d="M-4 -30l1 -6 6 -1 1 7a30 30 0 0 1 8 2m-14 -7v4" />
    )}
    <circle r="24" />
    <path d="M-23 2Q-23 -17 -6 -22M23 -2Q22 18 4 23M-4 -5C-10 2 -2 11 5 5S4 -10 -4 -5Z" />
    {[0, 90, 180, 270].map(angle =>
      <path key={angle} transform={"rotate(" + angle + ")"} d="M-3 -24L-2 -7M3 -24L2 -7M-9 -26l3 -2m1 2 3 -3m1 3 4 -3" />
    )}
  </>;
}

function SnowStar({ x, y, size }: { x: number; y: number; size: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} strokeWidth="1.5">
    {[0, 60, 120].map(angle =>
      <path key={angle} transform={`rotate(${angle})`} d="M0 -12V12M-3 -9L0 -6 3 -9M-3 9L0 6 3 9" />
    )}
  </g>;
}

const candyCars = [
  {
    tint: "#f6c451",
    outline: "M104 46Q102 14 113 15Q129 17 143 14C147 13 148 3 155 4C162 4 164 14 172 17C191 21 202 32 206 44C208 52 197 57 184 56Q174 56 166 53Q156 55 145 54L111 52Q104 51 104 46Z",
    details: "M150 11Q153 6 157 9M169 17Q162 19 160 32M170 54C170 40 186 39 189 54M193 50L199 44M197 50L201 46M127 21L140 19"
  },
  {
    tint: "#ed6282",
    outline: "M50 61C47 40 58 30 76 33Q88 36 91 32C99 20 110 17 112 36Q113 39 120 39L140 44C149 46 151 54 152 63C153 77 140 80 128 79L104 77Q74 76 56 70Q50 69 50 61Z",
    details: "M59 40Q65 35 76 37M96 34Q100 27 104 28M113 37Q105 39 102 51M110 43L106 49M108 50L106 54M118 77C118 65 125 62 131 65Q137 68 136 76M141 73L146 67M144 73L147 69M117 43L128 45"
  },
  {
    tint: "#66b960",
    outline: "M12 80C12 59 17 49 36 50Q41 51 44 46C50 36 57 38 61 50Q62 55 68 56L90 64C99 67 104 78 103 87Q102 99 79 97L53 92Q34 88 18 86Q11 85 12 80Z",
    details: "M18 63Q21 54 34 54M46 50Q49 43 53 44M64 55Q53 56 50 69M58 61L54 68M57 69L55 73M22 86C21 71 34 70 36 88M70 94C70 81 85 80 87 95M68 60L82 65M91 92L97 86M95 92L99 88M40 86L44 81M44 87L47 83"
  }
];

const paw = <g stroke="none" fill="currentColor">
  <path d="M-23 11Q-10 -13 0 -10Q10 -12 23 10C34 36 9 22 0 23S-34 35 -23 11" />
  <ellipse cx="-12" cy="-24" rx="8" ry="12" /><ellipse cx="10" cy="-25" rx="8" ry="12" />
  <ellipse cx="-29" cy="-8" rx="7" ry="10" /><ellipse cx="28" cy="-9" rx="7" ry="10" />
</g>;

const carrot = <>
  <path d="M53 81Q79 53 122 29C146 19 149 49 132 55Q41 92 53 81Z" />
  <path d="M130 27Q127 3 139 22 143 -4 144 22 167 -1 150 27 186 13 154 34 177 40 142 43M116 34l6 6m-26 7 4 5m-16 5 5 4m39 -6 -5 -6m-12 12 -5 -5M47 87l21 -2m11 -2 53 -2M58 27h19m-9 -11v22m85 20h9m-5 -5v12" />
</>;

const sketches = {
  spilledåse: <>
    <path d="M52 48L51 12Q74 13 89 7Q108 1 130 8Q146 13 165 12L164 48Z" />
    <path d="M56 46V16Q74 17 92 11Q111 5 129 12Q146 17 160 16V46" strokeWidth="1.3" />
    {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? "translate(216 0) scale(-1 1)" : undefined}>
      <path d="M56 16H75Q69 29 62 31L66 48H56ZM56 29L63 31M59 33L63 34" fill={paper} />
      <path d="M58 26L63 19M61 28L68 19M61 37L62 44" strokeWidth="1.2" />
    </g>)}
    <path d="M86 16Q78 17 80 23Q83 29 90 23Q83 23 86 16ZM132 18V26M128 22H136M140 29V34M137 32H143" strokeWidth="1.4" />
    <path d="M52 48L44 61 45 89 172 90 173 61 164 48M44 61L173 61M46 65H171M46 86L172 87M50 89V94H60L62 89M154 90L156 95H166V90" />
    <path d="M44 61L53 62 45 70M173 61H164L172 70M55 54L58 49H79L81 56 56 57ZM60 59H77M135 57A11 11 0 0 1 157 57ZM146 56V46M139 49L146 56 153 49" fill={paper} strokeWidth="1.5" />
    <ellipse cx="108" cy="53" rx="21" ry="4.5" fill={paper} />
    <g fill={paper}>
      <path d="M104 41L102 51 107 52 109 43 116 48 119 45 112 38Z" />
      <path d="M103 30L96 35 91 31 89 34 96 40 103 35 101 42 114 41 112 34 120 36 125 30 122 28 118 32 111 29Z" />
      <path d="M100 23C99 13 115 13 115 23C116 33 100 33 100 23ZM100 23L107 19Q109 23 115 22M105 25H105.5M111 25H111.5" />
    </g>
    <circle cx="108" cy="76" r="8" />
    <path d="M105 81L107 76A3 3 0 1 1 110 76L111 81Z" fill="currentColor" strokeWidth="1" />
    <path d="M60 78Q66 68 72 76T94 77M75 72L78 68 80 72 85 72 81 75 82 80 78 77 74 80 75 75 71 72ZM124 78Q132 69 141 77T159 75M137 71L139 67 141 71 146 72 142 75 143 79 139 77 135 80 136 75 132 72Z" strokeWidth="1.4" />
    <path d="M36 96L146 97M116 100L181 98M24 39V21L38 17V34M24 38C16 36 13 45 20 44Q25 43 24 38M38 33C30 30 27 40 34 39Q39 38 38 33M189 30V12Q189 16 197 19M189 29C181 27 176 36 184 35Q190 34 189 29M181 45H190M186 40V50M32 57H38M35 54V60" />
  </>,
  kanin: <>
    <path d="M16 65L33 63M22 69L30 68M34 85L51 83M63 94L123 93M87 97L108 96M136 29V41M130 35H142M149 20V26M146 23H152" strokeWidth="1.5" />
    <g fill={paper} strokeWidth="2.1">
      <path d="M55 60C45 67 34 57 40 51Q39 43 47 44Q56 41 58 51Z" />
      <path d="M90 67Q104 80 117 70C123 65 117 62 110 64L95 58Z" />
      <path d="M88 45C70 37 47 43 48 62Q48 69 39 71C29 75 39 84 49 79L65 72Q77 77 89 69Q105 82 111 73Q113 68 104 68L96 53Z" />
      <path d="M58 65C60 53 80 54 77 67Q76 74 61 79L48 87C41 90 37 83 43 79L57 70" />
      <path d="M85 46C74 44 60 30 44 35L51 41 45 45Q61 43 80 55Z" />
      <path d="M57 35L53 45M62 36L58 45M85 40C75 45 78 57 93 63Q99 64 102 56Z" />
      <circle cx="84" cy="56" r="6" />
      <path d="M84 52L85 55 88 56 85 57 84 60 83 57 80 56 83 55Z" strokeWidth="1" fill="currentColor" />
      <path d="M89 38C80 37 52 20 59 14C65 8 88 20 99 32M97 31C88 23 81 4 89 4C99 4 106 24 105 32Z" />
      <path d="M68 19Q77 21 90 32M92 11Q97 17 100 27" strokeWidth="1.4" />
      <path d="M85 45L81 44 86 40 84 38 89 37Q92 29 104 29L103 26 110 30Q121 31 123 41Q134 48 119 54Q100 61 88 51L84 50 87 47Z" />
      <ellipse cx="111" cy="41" rx="3.6" ry="4.6" fill="currentColor" />
      <circle cx="112" cy="39.5" r="1.45" stroke="none" />
      <path d="M122 43L127 44 124 47Z" fill="currentColor" />
      <path d="M123 47Q121 51 117 48M124 49L133 48M124 51L131 53M99 46L97 49M103 46L101 49M45 80L49 79M47 84L51 82M64 61L68 59" fill="none" strokeWidth="1.35" />
    </g>
    <g transform="translate(117 46) scale(.55)" strokeWidth="3.2">{carrot}</g>
  </>,
  tannhjul: <>
    <g transform="translate(95 54) rotate(18)"><Gear teeth={12} /></g>
    <g transform="translate(146 35) scale(.65) rotate(10)"><Gear teeth={12} /></g>
    <path d="M36 73l132 -48M87 9l17 88M39 80l45 -2m26 -63q-44 -11 -54 27l-2 -11m2 11 10 -5M143 65q17 2 29 -13l-1 8m1 -8 -9 1" strokeWidth=".85" />
  </>,
  tog: <>
    <path d="M10 86Q114 81 207 85m-189 5 45 -2m21 0 112 1M86 64l102 -1 8 13 -10 -1 -4 -6 -96 1zM94 63V31l39 1 -1 31m-42 -33 2 -6 45 1 2 7 -49 -1zm11 6 1 14 21 -1 1 -13zm32 4q24 -2 45 0l1 21 -47 1m26 -23 -3 -14 -4 -2 1 -5 20 1v5l-4 2 -1 13m-30 1 1 -6 11 1 1 4m30 9q10 4 0 10M95 58l35 -1m6 0 42 1m-26 -16 1 15m18 -16 1 15" />
    {[109, 144, 171].map((x, i) => <g key={x} transform={"translate(" + x + " 73) scale(" + (i ? .79 : 1) + ")"}>
      <circle r="11" fill={paper} /><circle r="7" /><path d="M0 -7V7M-7 0H7M-5 -5L5 5M5 -5L-5 5" />
    </g>)}
    <path d="M159 14q-5 -6 -14 -3c-8 4 -10 -6 -20 -3m-7 1 -12 -1M49 78q-10 -17 11 -18c-1 -5 1 -10 6 -11 -23 -2 -27 -16 -7 -8l11 6c-20 -20 -8 -24 6 1q15 8 -1 15l11 -3q6 3 0 6l-13 5 -5 7q9 6 -6 5l-6 -1q-25 5 -15 -2l9 -2m1 -6q5 -8 10 -1l-3 8m-13 -11q-11 -5 -8 5l7 2m28 -20h1" />
    <path d="M24 62l13 -2m-21 8 13 -1m52 -23 6 4m-3 -10 4 6m17 2 5 -7m-2 9 7 -8m45 -12 5 -1m-5 4 4 -3m-3 6 4 -3m-4 6 4 -3m22 46 10 -1" strokeWidth="1.1" />
  </>,
  teleskop: <>
    <g transform="rotate(-25 107 43)">
      <path d="M53 39h17v8H52zm18 -4 28 -1v17l-29 -1zm28 -5 63 1v24l-63 1zM104 31l1 24m50 -23v22M76 36v13M48 37h4v12h-4z" />
      <path d="M110 51l7 -5m-3 5 6 -4m-2 5 8 -6m-3 6 7 -6m-3 6 7 -6m-3 6 6 -5m-3 5 9 -6m-3 6 6 -5m-2 5 8 -6M77 46l19 -1M107 35l29 -1" strokeWidth="1" />
    </g>
    <path d="M105 59q1 12 11 1l-1 -5m-9 9 -27 29 9 -2 21 -27 -4 30 4 2 4 -33 22 30h6l-25 -31M59 94l95 -1m-81 5 31 -1" />
    <path d="M48 29l3 -10 3 10 9 2 -9 2 -3 9 -2 -9 -10 -2zm27 -13h10m-5 -6v12m79 47h14m-7 -8v15m13 -36h7m-4 -4v8" />
  </>,
  skygge: <>
    <path fill="currentColor" strokeWidth="1.6"
      d="M62 98Q63 65 76 45Q88 27 104 23L111 22Q132 26 144 46Q155 65 157 98L143 97 146 98 116 97 118 98 88 97 91 98Z" />
    <path fill="currentColor" stroke="none" d="M103 24Q107 17 110 15L110 7L113 7L114 24Z" />
    <path d="M112 16L112 8Q112 5 109 5L105 5Q102 5 103 10Q103 13 107 12L107 9" strokeWidth="2.1" />
    <g fill={paper} stroke="none">
      <path d="M91 71L91 60Q91 53 98 55L98 66Q98 73 91 71ZM123 68L123 55Q130 53 130 61L130 67Q128 71 123 68Z" />
      <path d="M97 96L99 89 101 91 109 89 111 85 112 90 121 89 123 94 120 94 119 92 117 93 116 97 115 93 106 92 104 94 102 93 100 96Z" />
    </g>
    <path stroke={paper} opacity=".26" strokeWidth="1.1"
      d="M79 46L88 37M75 54L85 43M72 61L81 51M71 66L76 60M68 76L73 70M67 84L71 79M131 95L136 90M136 96L142 89M143 95L148 89M149 96L153 91" />
  </>,
  stjerner: <>
    <path d="M28 59L62 38 93 60 123 34 145 51 189 21" strokeDasharray="3 5" />
    {[[28,59],[62,38],[93,60],[123,34],[145,51],[189,21]].map(([x,y], i) =>
      <path key={x} transform={"translate(" + x + " " + y + ") scale(" + (.6 + i % 3 * .22) + ")"}
        d="M0 -12Q0 -1 9 0 0 1 0 13 -1 0 -10 0 -1 -1 0 -12Z" />
    )}
  </>,
  gulrot: carrot,
  kassett: <g transform="rotate(12 110 52)">
    <path d="M78 15l49 -2 8 4v75l-50 2 -7 -4zM79 15l6 4v74m1 -74 49 -2" />
    <path d="M124 18l11 -1v75l-10 1zM92 13V9h9v4m34 12h3v11h-3" />
    <path d="M95 36l16 -1v42H95z" />
    <path d="M98 49h10v14H98zm0 -6a4 4 0 1 0 8 0 4 4 0 1 0 -8 0m1 26a4 4 0 1 0 8 0 4 4 0 1 0 -8 0" />
    <path d="M86 30l38 -1m-32 -4h15m-14 60h20m3 -31 2 -4 3 4m-3 -3v9M80 84l3 -4m-3 -2 3 -4m-3 -2 3 -5m-4 -1 4 -5M147 40v-18l17 -6v17m-17 5q-11 -1 -7 5 7 1 7 -5m17 -6q-11 -1 -7 5 7 1 7 -5M55 64v-17l8 4m-8 11q-11 -1 -7 5 7 1 7 -5" />
  </g>,
  pote: <g transform="translate(110 52) rotate(-21)">{paw}</g>,
  hanske: <>
    <g transform="rotate(11 106 55)" fill={paper} strokeWidth="1.7">
      <path d="M85 61L79 90Q100 99 127 92L124 62Z" />
      <path d="M84 67L88 84 102 91 120 86 125 69M81 84Q102 94 126 87M98 80L102 87 108 81" fill="none" />
      <path d="M79 34L81 57 86 69 103 80 124 69 133 49 131 28Z" />
      <path d="M87 42L92 61 103 71 116 62 124 42M84 51L91 67 102 76M120 66L127 51" fill="none" />
      <path d="M79 42Q76 35 68 34Q62 34 63 42L68 55 85 68 89 60 81 48Z" />
      <path d="M65 47L77 40M69 55L81 48M83 69L78 78M128 70L133 81" fill="none" />
      <path d="M70 45L76 45 79 51 75 55 69 52Z" />
      {[34, 29, 29, 33].map((y, i) =>
        <g key={i} transform={`translate(${84 + i * 14} ${y})`}>
          <path d="M-7 0L-6 -15Q-5 -22 5 -19L7 -13 7 0 3 7 -4 6Z" />
          <path d="M-6 -12L6 -13M-7 -7L6 -8M-3 -16L2 -17" />
          <path d="M-5 -2L-1 -6 4 -4 5 1 1 5 -4 3Z" />
          <path d="M-2 -2L0 -3" strokeWidth="1" />
        </g>
      )}
      <path d="M92 51L96 41 104 38 114 43 117 54 105 66 96 61Z" />
      <path d="M96 51L100 43 107 42 113 49 111 57 104 62 97 57Z" />
      <path d="M99 51L102 46 105 45M105 58L110 53M106 55L110 51M87 74L90 72M89 78L94 75M91 82L96 79M113 84L119 78" strokeWidth="1.2" />
    </g>
    <path d="M53 25L46 19M57 12L60 20M42 33L51 34M156 46L169 39 179 18" strokeDasharray="2 5" />
    <path transform="translate(10 0)" d="M143 11L145 21 154 24 145 25 142 36 141 26 131 23 141 21ZM166 13H174M170 9V17M178 35H186M182 31V39M43 64H54M48 58V69" />
  </>,
  olaf: <g strokeWidth="1.55">
    <SnowStar x={57} y={25} size={.88} /><SnowStar x={162} y={17} size={.55} />
    <SnowStar x={177} y={73} size={.8} /><SnowStar x={64} y={81} size={.53} />
    <path d="M89 94L138 94M73 97L113 97M123 98L145 98" opacity=".45" />
    <g strokeWidth="2.5">
      <path d="M103 62L91 57 86 52 74 47 66 39M74 47L63 45M73 47L70 37M73 48L64 51" />
      <path d="M119 61L130 57 137 51 147 48 154 38M147 48L150 36M147 48L158 44M147 48L157 51" />
    </g>
    <g fill={paper}>
      <path d="M100 83C83 92 98 99 107 91L108 86M118 85Q117 96 128 93Q135 91 126 82" />
      <path d="M101 66C96 69 89 85 98 88Q112 92 127 87C134 83 127 66 119 65Z" />
      <path d="M105 51Q96 56 101 65Q109 70 121 66Q127 59 117 50Z" />
      <g transform="rotate(-7 111 37)">
        <path d="M109 18Q108 9 99 6M111 18Q114 7 109 3M113 17Q119 7 123 9" fill="none" strokeWidth="2" />
        <path d="M102 51C97 43 88 32 96 27C99 25 99 16 110 16Q121 15 125 26C134 32 125 44 119 51Q110 59 102 51Z" />
        <path d="M98 35Q110 41 124 35Q112 60 98 35Z" fill="currentColor" />
        <path d="M107 38L108 42Q111 43 115 42L116 38Z" strokeWidth="1" />
        <path d="M100 22Q103 18 108 19M115 19Q120 18 122 22" strokeWidth="2.1" />
        <ellipse cx="106" cy="27" rx="4.4" ry="5" />
        <ellipse cx="116" cy="27" rx="4.4" ry="5" />
        <path d="M107 27h.1M117 27h.1" strokeWidth="3.7" />
        <path d="M111 34Q107 31 112 30Q118 29 128 34Q119 36 111 34Z" strokeWidth="1.2" />
      </g>
    </g>
    <path d="M98 77L96 82 99 85M100 80L99 83M102 60L104 64M121 87L123 90" strokeWidth="1" />
    <g fill="currentColor"><circle cx="112" cy="61" r="2.3" /><circle cx="111" cy="73" r="2.6" /><circle cx="113" cy="82" r="2.3" /></g>
  </g>,
  bilar: <>
    <path d="M17 89L52 95M32 94L39 95M101 81L137 83M111 85L121 86M156 57L192 60M175 62L187 62" strokeWidth="1.1" />
    {candyCars.map(({ tint, outline, details }) =>
      <g key={tint}>
        <path d={outline} fill={paper} />
        <path d={details} strokeWidth="1.2" opacity=".72" />
      </g>
    )}
  </>,
  skjerf: <g strokeWidth="1.8">
    <path d="M87 16Q109 8 133 16C157 26 134 59 101 46C81 40 68 24 87 16Z" fill={paper} />
    <path d="M85 27Q105 16 137 27M91 29L96 25M101 27L106 23M111 27L117 23M122 27L126 24" />
    <path d="M116 35C132 33 135 75 174 63L181 82C127 99 126 61 99 50Z" fill={paper} />
    <path d="M115 46C134 41 130 27 139 21Q150 33 137 46C120 65 90 53 78 42Q68 32 80 21Q93 33 115 31Z" fill={paper} />
    <path d="M80 31Q92 46 116 40M83 38Q95 50 111 47M126 45L138 35M128 49L135 44" />
    <path d="M112 37C104 38 93 67 50 59L45 81Q93 95 129 48Q128 37 112 37Z" fill={paper} />
    <path d="M56 61L51 82M62 61L57 83M160 65L166 85M166 65L172 84" strokeWidth="1.35" />
    <path d="M71 66C63 60 59 70 69 77C87 69 76 59 71 66Z" fill={paper} strokeWidth="1.35" />
    <path d="M50 76l-3 2m4 -8 -3 2m4 -8 -3 3M173 68l3 -3m-2 8 4 -4m-2 9 3 -4M86 67Q108 57 115 43M97 69Q112 59 116 52M129 56Q141 71 154 72M134 66L143 75" strokeWidth="1.2" />
    <path d="M49 61L38 58M48 65L36 64M47 69L35 68M47 73L33 72M46 76L35 78M45 80L32 81M175 64L184 58M177 67L188 63M178 71L190 68M179 74L190 72M180 78L192 76M181 81L192 81" />
  </g>,
  kråke: <g fill="currentColor" strokeWidth="1.4">
    <path d="M71 91Q64 73 76 54L72 57Q76 48 77 36Q78 16 95 11L91 9 105 10
      102 4 113 9 111 2 121 10 122 6Q136 14 138 32L141 29 140 41
      Q143 53 153 62L147 60Q155 70 155 82L149 76 151 92 141 84 143 94
      131 87 133 96 122 90 123 98 113 92 110 101 102 94 97 100 92 91
      86 97 82 87 76 94 75 82Z" />
    <g fill="none" stroke={paper} strokeWidth="1.25" opacity=".64">
      <path d="M80 31Q83 18 98 14M84 28L95 19M91 25L98 21M124 15L133 26M131 18L136 28
        M80 41L77 51M84 44Q81 55 76 60M89 45L84 56M92 51L88 60M137 45L144 57" />
      <path d="M79 61Q71 70 73 79M86 59Q77 70 78 83M88 64L82 76M85 76L86 89
        M91 73Q90 85 95 92M96 79L99 88M103 83L108 95M111 84L116 92
        M137 59L149 70M137 64Q139 72 146 79M132 68L140 82M126 74L132 83M118 77L124 86" />
    </g>
    <path d="M92 45L95 57 99 55 105 68 108 64 115 74 117 70 126 77 124 68 130 69"
      stroke={paper} opacity=".6" fill="none" />
    <path d="M96 44Q105 34 113 34C124 34 135 47 135 61Q131 57 124 56Q105 54 96 44Z"
      stroke={paper} strokeWidth="1.8" />
    <path d="M97 44Q119 43 134 60M114 37Q125 39 131 53M102 47L116 51M106 41L109 40"
      fill="none" stroke={paper} strokeWidth="1.3" />
    {[[90, 34], [110, 20], [129, 33]].map(([x, y]) =>
      <g key={x} transform={`translate(${x} ${y})`} stroke={paper}>
        <circle r="6.3" strokeWidth="2.4" />
        <circle cx="-1.8" cy="-1.9" r="1.9" fill={paper} stroke="none" />
        <path d="M1 4Q4 3 4 1" fill="none" strokeWidth="1" />
      </g>
    )}
  </g>,
  "gave-og-pote": <>
    <g transform="translate(13 1) rotate(-4 70 56)" strokeWidth="1.8">
      <path d="M32 85L109 90 125 83M43 91L95 94" opacity=".42" />
      <path d="M37 38L94 44 109 36 107 79 92 87 38 81Z" fill={paper} />
      <path d="M94 44L92 87 107 79 109 36Z" fill={paper} />
      <path d="M59 43L72 46 71 84 58 83ZM99 44L105 40 103 81 98 84Z" fill={paper} />
      <path d="M32 31L48 25 114 30 113 42 95 50 33 44Z" fill={paper} />
      <path d="M33 32L96 38 114 30M96 38L95 50M96 71l9 -10m-10 16 10 -11m-10 16 10 -11M41 51L40 76M45 73L44 78M82 80L89 74M85 81L89 78" strokeWidth="1.35" />
      <g fill={paper}>
        <path d="M58 47L58 34 71 27 86 28 73 36 73 48ZM69 31L101 35 100 48 108 44 109 32 84 29Z" />
        <path d="M73 29C35 28 43 -5 73 22C92 -3 115 19 78 29L90 39 82 38 80 44 72 30 53 40 54 34 47 32Z" />
        <path d="M68 23Q46 10 58 25M79 24Q99 8 91 21" fill="none" />
        <path d="M68 22Q74 18 79 22L78 30 68 29Z" />
      </g>
      <path d="M69 29Q59 41 70 51" fill="none" />
      <path d="M69 49L77 52 82 64 69 69 63 55Z" fill={paper} />
      <path d="M72 57C66 53 66 61 74 62C78 56 73 53 72 57Z" fill="currentColor" stroke="none" />
      <path d="M25 28H13M19 22V34M33 20L25 13M39 14L36 7" />
    </g>
    <g transform="translate(167 70) rotate(18) scale(.8)" opacity=".34">{paw}</g>
  </>
};

export function Sketch({ name }: { name: string }) {
  const maskId = useId();
  if (!Object.hasOwnProperty.call(sketches, name)) return null;
  return (
    <svg className="journal__sketch" data-name={name} viewBox="0 0 220 104" aria-hidden="true"
      strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <mask id={maskId} color="white" stroke="white">
        {sketches[name as keyof typeof sketches]}
      </mask>
      {name === "bilar" && <g opacity=".14">
        {candyCars.map(({ tint, outline }) => <path key={tint} d={outline} fill={tint} />)}
      </g>}
      <rect width="220" height="104" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}
