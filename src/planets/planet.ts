import type { ComponentType, ReactElement } from "react";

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
  badge: string | ReactElement;
  path: `/${string}`;
  aliases?: readonly `/${string}`[];
  hueShift?: number;
  ticketNote?: string;
  activities?: readonly Activity[];
  Scene: ComponentType<PlanetProps>;
};
