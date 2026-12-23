import type { CSSProperties } from "react";
import { memories } from "../../../app/profile";
import { withBase } from "../../../shared/basePath";
import type { Trip } from "./trips";

export function TripPhoto({ trip, full = false }: { trip: Trip; full?: boolean }) {
  const crop = { "--focus": trip.focus, "--wide-focus": trip.wideFocus } as CSSProperties;
  return (
    <img alt={trip.country} draggable={false} style={full ? undefined : crop}
      src={memories?.media.get("photos/" + trip.id + ".webp") ?? withBase("/images/worlds/minner/postcards/" + trip.picture)} />
  );
}
