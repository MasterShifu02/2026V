import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { withBase } from "../../../shared/basePath";
import { useMapSounds } from "../map/useMapSounds";
import { distance, world } from "../map/world";
import type { Ornament } from "./ornaments";
import { postmark } from "./trips";
import "./memory-tree.css";

export type TreeAlbum = { ornaments: Ornament[]; initial: number };

// One generous touch target. Map its coordinates back to the actual branches,
// even when the camera follows Freia on a narrow screen.
const tree = { x: 588, y: 458, width: 174, height: 163 };
const percent = (part: number, total: number) => (100 * part) / total + "%";

type TreeSpotProps = {
  ornaments: Ornament[];
  offscreen: boolean;
  open: (index: number) => void;
};

export function TreeSpot({ ornaments, offscreen, open }: TreeSpotProps) {
  const [hover, setHover] = useState<number>();
  const active = ornaments[hover ?? 0];

  function nearest(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = {
      x: tree.x + tree.width * (event.clientX - rect.left) / rect.width,
      y: tree.y + tree.height * (event.clientY - rect.top) / rect.height
    };
    const distances = ornaments.map(item => distance(item, point));
    return distances.indexOf(Math.min(...distances));
  }

  return (
    <button type="button" aria-label="Reiseminner i juletreet" aria-haspopup="dialog"
      tabIndex={offscreen ? -1 : 0} aria-hidden={offscreen}
      className="winter__spot memory-tree"
      style={{
        left: percent(tree.x, world.width), top: percent(tree.y, world.height),
        width: percent(tree.width, world.width), height: percent(tree.height, world.height)
      }}
      onMouseMove={event => setHover(nearest(event))}
      onMouseLeave={() => setHover(undefined)}
      onClick={event => open(event.detail ? nearest(event) : 0)}>
      <span>{active.trip.country}</span>
      <i aria-hidden style={{ left: percent(active.x - tree.x, tree.width), top: percent(active.y - tree.y, tree.height) }} />
    </button>
  );
}

export function MemoryTree({ ornaments, initial }: TreeAlbum) {
  const [index, setIndex] = useState(initial);
  const [full, setFull] = useState(false);
  const { trip, day, note } = ornaments[index];
  const sound = useMapSounds();
  const count = ornaments.length;

  useEffect(() => {
    sound(note);
  }, [note, sound]);

  function turn(step: number) {
    setIndex(current => (current + step + count) % count);
  }

  useEffect(() => {
    if (count < 2) return;
    function keydown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      turn(event.key === "ArrowLeft" ? -1 : 1);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [count]);

  return (
    <div className="bauble" style={{ "--glass": day } as CSSProperties}>
      <button type="button" className="bauble__picture" data-full={full}
        aria-label={full ? "Vis julekulen" : "Se hele bildet"}
        onClick={() => setFull(!full)}>
        <img key={trip.id} draggable={false} alt={trip.country}
          src={withBase("/images/worlds/minner/postcards/" + trip.picture)} />
        {!full && <i aria-hidden />}
      </button>
      <div className="bauble__caption" aria-live="polite" aria-atomic="true">
        <h2 id="visit-title">{trip.country}</h2>
        <time dateTime={trip.date}>{postmark(trip)}</time>
      </div>
      {count > 1 && <>
        <button type="button" aria-label="Forrige minne" className="bauble__prev" onClick={() => turn(-1)}>‹</button>
        <button type="button" aria-label="Neste minne" className="bauble__next" onClick={() => turn(1)}>›</button>
        <div className="bauble__beads" aria-hidden>
          {ornaments.map(({ trip }, i) => <i key={trip.id} data-current={i === index} />)}
        </div>
      </>}
    </div>
  );
}
