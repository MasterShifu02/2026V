import type { ComponentType } from "react";

export type Activity = {
  path: `/${string}`;
  title: string;
  ticketHint?: string;
};

export type PlanetProps = {
  recipientName: string;
  planetName: string;
  activity: Activity | null;
  navigate: (path: string) => void;
};

export type Planet = {
  name: string;
  badge: string;
  path: `/${string}`;
  hueShift?: number;
  activities?: readonly Activity[];
  Scene: ComponentType<PlanetProps>;
};
