import { memories } from "../../app/profile";
import { lazy, Suspense } from "react";
import { usePageTitle } from "../../shared/usePageTitle";
import { withBase } from "../../shared/basePath";
import { useWinterRevision } from "../../shared/storage/gameSave";
import type { Planet, PlanetProps } from "../planet";
import { winterJourney } from "./warp/winterJourney";
import "./styles.css";

const loadMap = () => import("./map/WinterMap");
const WinterMap = lazy(loadMap);
const winter = {
  path: "/minner/vinterkart",
  title: "Vinterkartet · Minner",
} as const;

export const minner: Planet = {
  name: "Minner",
  path: "/minner",
  aliases: ["/katteplaneten"],
  badge: <PawPrint />,
  planetClassName: "minner-planet",
  ticketNote: memories?.sky.winterNote ?? "Husk varme klær.",
  soundtrack: { path: withBase("/audio/worlds/minner/polar-express.mp3"), volume: .50 },
  prepareJourney() {
    void loadMap().catch(() => { /* React retries the import at arrival. */ });
    return winterJourney(winter.path);
  },
  activities: [winter],
  Scene: Minner
};

function PawPrint() {
  return (
    <svg className="minner-badge" viewBox="0 0 40 40" fill="currentColor" aria-hidden>
      <ellipse cx="6" cy="17" rx="4" ry="6" transform="rotate(-24 6 17)" />
      <ellipse cx="15" cy="10" rx="4" ry="6" transform="rotate(-10 15 10)" />
      <ellipse cx="25" cy="10" rx="4" ry="6" transform="rotate(10 25 10)" />
      <ellipse cx="34" cy="17" rx="4" ry="6" transform="rotate(24 34 17)" />
      <path d="M20 18c-5 0-12 9-12 13 0 8 8 3 12 3s12 5 12-3c0-4-7-13-12-13Z" />
    </svg>
  );
}

function Minner({ planetName, activity, onLanding }: PlanetProps) {
  usePageTitle(activity?.title ?? planetName);
  const revision = useWinterRevision();

  return (
    <Suspense fallback={<main className="minner" aria-busy="true" />}>
      <WinterMap key={revision} onLanding={onLanding} />
    </Suspense>
  );
}
