import { paths } from "../app/siteConfig";
import type { Planet, PlanetProps } from "../planets/planet";
import { LockedPage } from "../shared/LockedPage";
import { usePageTitle } from "../shared/usePageTitle";

type TicketRequiredProps = Pick<PlanetProps, "activity" | "navigate"> & { planet: Planet };

export function TicketRequired({ planet, activity, navigate }: TicketRequiredProps) {
  usePageTitle(activity?.title ?? planet.name);

  if (activity) {
    return (
      <LockedPage
        eyebrow="Inngang Låst"
        heading="Du ma bruke billetten forst"
        story={activity.ticketHint ?? "Fullfor escape room og bruk billetten for a ga videre i historien."}
        action="Til portalen"
        path={planet.path}
        navigate={navigate}
      />
    );
  }

  return (
    <LockedPage
      eyebrow="Tomt Univers"
      heading="Du ma fullfore escape room forst"
      story={`Porten til ${planet.name} reagerer bare pa billetten fra black hole.`}
      action="Gaa til black hole"
      path={paths.escape}
      navigate={navigate}
    />
  );
}
