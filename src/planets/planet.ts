import type { ComponentType, ReactElement } from "react";
import type { Journey } from "../universe/travel/journey";

export type Activity = {
  path: `/${string}`;
  title: string;
};

export type PlanetProps = {
  recipientName: string;
  planetName: string;
  activity: Activity | null;
  navigate: (path: string) => void;
  onLanding?: (target: HTMLElement | null) => void;
};

export type Planet = {
  name: string;
  badge: string | ReactElement;
  path: `/${string}`;
  aliases?: readonly `/${string}`[];
  planetClassName?: string;
  ticketNote?: string;
  soundtrack?: { path: string; volume: number };
  prepareJourney?: () => Journey;
  activities?: readonly Activity[];
  Scene: ComponentType<PlanetProps>;
};
