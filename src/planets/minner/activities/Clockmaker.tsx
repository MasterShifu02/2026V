import { personalize } from "../../../app/profile";
import type { CSSProperties } from "react";
import * as art from "./clockmakerArt";
import { phraseSeconds } from "./melody";
import "./clockmaker.css";

// One SVG path per colour keeps the stage small. The artwork is static,
// so build the paths once and let the music move the individual groups.
function pixels(rows: string[], x = 0, y = 0) {
  const paths = new Map<string, string>();
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length;) {
      const symbol = row[j];
      const start = j++;
      while (row[j] === symbol) j++;
      if (symbol === ".") continue;
      const fill = art.palette[symbol as keyof typeof art.palette];
      const run = `M${4 * (x + start)} ${4 * (y + i)}h${4 * (j - start)}v4H${4 * (x + start)}Z`;
      paths.set(fill, (paths.get(fill) ?? "") + run);
    }
  });
  return Array.from(paths, ([fill, d]) => <path key={fill} fill={fill} d={d} />);
}

const portrait = (
  <g className="clockmaker__head">
    {pixels(art.portrait, 13, 1)}
    <g className="clockmaker__expression">
      {pixels(art.expression, 19, 13)}
      {pixels(art.blink, 20, 16)}
      {pixels(art.blink, 30, 16)}
      <g className="clockmaker__eyes">
        {pixels(art.eye, 20, 15)}
        {pixels(art.eye, 30, 15)}
      </g>
    </g>
  </g>
);

const figure = (
  <>
    <path fill="#39091aad" d="M60 216h80v8H60z" />
    {pixels(art.boots, 15, 35)}
    <g className="clockmaker__bow">
      {pixels(art.jacket, 16, 23)}
      <g className="clockmaker__offer">
        {pixels(art.roseSleeve, 31, 24)}
        <g className="clockmaker__wrist">
          {pixels(art.rose, 30, 18)}
          {pixels(art.glove, 31, 29)}
        </g>
      </g>
      <g className="clockmaker__sleeve">
        {pixels(art.sleeve, 11, 24)}
        <g className="clockmaker__forearm">{pixels(art.forearm, 11, 30)}</g>
      </g>
      {portrait}
    </g>
  </>
);

const petals = (
  <g className="clockmaker__petals">
    {[0, 1, 2].map(i => <g key={i}>{pixels(art.petal)}</g>)}
  </g>
);
const heart = <g className="clockmaker__heart">{pixels(art.heart, 39, 7)}</g>;

// Both pedestals use the same drawing. Only the close-up dances to the music.
export function Clockmaker({ miniature = false }: { miniature?: boolean }) {
  return (
    <svg className={miniature ? "winter__miniature" : "clockmaker"} viewBox="0 0 200 224"
      aria-hidden={miniature} role="img" aria-label={personalize("Adi i blå dress med en rød rose i metallhånden")}
      shapeRendering="crispEdges" style={{ "--phrase": phraseSeconds + "s" } as CSSProperties}>
      {!miniature && petals}
      {figure}
      {!miniature && heart}
    </svg>
  );
}
