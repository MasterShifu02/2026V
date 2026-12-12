import { lazy, Suspense } from "react";
import { withBase } from "../../shared/basePath";
import { usePageTitle } from "../../shared/usePageTitle";
import type { Planet, PlanetProps } from "../planet";
import { hasOpenedGift } from "./giftProgress";
import "./styles.css";

const WinterMap = lazy(() => import("./map/WinterMap"));
const winter = {
  path: "/minner/vinterkart",
  title: "Vinterkartet · Minner",
  ticketHint: "Bruk billetten til Minner for å komme til vinterkartet."
} as const;

export const minner: Planet = {
  name: "Minner",
  path: "/minner",
  aliases: ["/katteplaneten"],
  badge: <PawPrint />,
  hueShift: 150,
  ticketNote: "Winter Is Coming!",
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

function Minner({ planetName, recipientName, activity, navigate }: PlanetProps) {
  usePageTitle(activity?.title ?? planetName);

  if (activity?.path === winter.path) {
    return (
      <Suspense fallback={<main className="minner" aria-busy="true" />}>
        <WinterMap />
      </Suspense>
    );
  }

  const opened = hasOpenedGift();
  return (
    <main className="minner">
      <img
        className="minner__view"
        src={withBase(opened ? "/images/worlds/minner/freia-arrival.webp" : "/images/worlds/minner/gift-arrival.webp")}
        alt={opened
          ? "Sibirkatten Freia sitter med rødt skjerf på et tak over en opplyst kanalby. Ved siden av henne står en spilledåse under en snor med fotografier."
          : "En rød julegave med gullsløyfe står ved siden av en spilledåse på et tak over en opplyst kanalby."}
      />
      <header className="minner__welcome">
        <p>Velkommen, {recipientName}</p>
        <h1>{planetName}</h1>
      </header>
      <button type="button" className="minner__enter" onClick={() => navigate(winter.path)}>
        <PawPrint /> Utforsk Minner
      </button>
    </main>
  );
}
