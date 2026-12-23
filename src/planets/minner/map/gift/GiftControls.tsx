import { personalize } from "../../../../app/profile";
import { bed, envelope, start, world, type Point } from "../world";
import type { GiftScene } from "./useGift";

type Props = {
  gift: GiftScene;
  tap: () => void;
  read: () => void;
  offscreen: boolean;
};

function hit(point: Point, width: number, height: number) {
  return {
    left: (point.x / world.width * 100) + "%",
    top: ((point.y - height / 2 + 9) / world.height * 100) + "%",
    width: (width / world.width * 100) + "%",
    height: (height / world.height * 100) + "%"
  };
}

const hints = [
  personalize("Trykk på gaven til Ani."),
  "Pakken rister. Trykk igjen.",
  "Sløyfen løsner. Det lyser under lokket.",
  "En liten grå pote vinker.",
  "To blå øyne titter opp."
];

export function GiftControls({ gift, tap, read, offscreen }: Props) {
  const { phase, taps } = gift;
  const wrapped = phase === "wrapped";
  const sleeping = phase === "sleeping";
  const label = wrapped ? personalize("Åpne gaven til Ani") : sleeping ? personalize("Vekk Freia") : personalize("Legg Freia i esken");
  const message = wrapped ? hints[taps]
    : sleeping ? (taps ? personalize("Freia gjesper. Trykk én gang til.") : personalize("Freia sover i esken. Trykk to ganger for å vekke henne."))
    : phase === "opening" ? personalize("Freia hopper ut av pakken!")
    : phase === "waking" ? personalize("Freia strekker seg og hopper ut.")
    : phase === "settling" ? personalize("Freia kryper opp i esken.")
    : "";

  return (
    <>
      <span className="winter__voice" role="status">{message}</span>
      {(wrapped || sleeping || phase === "awake") && (
        <button type="button" className="winter__gift" onClick={tap} aria-label={label}
          onKeyDown={event => { if (event.repeat && event.key === "Enter") event.preventDefault(); }}
          tabIndex={offscreen ? -1 : 0} aria-hidden={offscreen}
          style={wrapped ? hit(start, 156, taps >= 3 ? 195 : 151) : hit(bed, 97, sleeping ? 140 : 83)} />
      )}
      {(sleeping || phase === "awake") && (
        <button type="button" className="winter__gift winter__envelope"
          aria-label={personalize("Les brevet fra Adi")} tabIndex={offscreen ? -1 : 0} aria-hidden={offscreen}
          onClick={read} style={hit(envelope, 67, 62)} />
      )}
    </>
  );
}
