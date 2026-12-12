import { paths, siteConfig } from "./app/siteConfig";
import { useNavigation } from "./app/useNavigation";
import { AccessCodeGate } from "./flows/access/AccessCodeGate";
import { BlackHoleEscapeRoom } from "./flows/escape-room/BlackHoleEscapeRoom";
import { IntroScene } from "./flows/intro/IntroScene";
import { ValentinePromptScene } from "./flows/prelude/ValentinePromptScene";
import { findDestination, planets } from "./planets/registry";
import { withBase } from "./shared/basePath";
import { useSessionFlag } from "./shared/useSessionFlag";
import { TicketRequired } from "./universe/TicketRequired";
import { UniverseReturnButton } from "./universe/UniverseReturnButton";
import { UniverseScene } from "./universe/UniverseScene";
import { useTravel } from "./universe/travel/useTravel";

const { recipientName } = siteConfig;

export default function App() {
  const { pathname, navigate } = useNavigation();
  const travel = useTravel(navigate);
  const [unlocked, unlock] = useSessionFlag("ani_site_access", "granted");
  const [preludeDone, finishPrelude] = useSessionFlag("ani_prelude_completed");
  const [escapeDone, finishEscape] = useSessionFlag("ani_escape_completed");
  const [hasTicket, grantTicket] = useSessionFlag("ani_escape_ticket_granted", "granted");

  if (!unlocked) return <AccessCodeGate onUnlock={unlock} />;

  const destination = findDestination(pathname);
  const enterUniverse = () => navigate(paths.universe);
  const earnTicket = () => {
    finishEscape();
    grantTicket();
  };

  if (pathname === withBase(paths.escape)) {
    return (
      <BlackHoleEscapeRoom
        recipientName={recipientName}
        singlePlanetName={planets.length === 1 ? planets[0].name : undefined}
        showDevSkip={siteConfig.enableDevEscapeSkip}
        onEscapeCompleted={() => {
          earnTicket();
          enterUniverse();
        }}
      />
    );
  }

  // Older sessions can have a completed quiz without a ticket.
  const needsGate = destination && !destination.activity && escapeDone && !hasTicket;
  if (pathname === withBase(paths.universe) || needsGate) {
    return (
      <>
        <UniverseScene
          recipientName={recipientName}
          planets={planets}
          hasAccessKey={hasTicket}
          onRequestAccessKey={() => navigate(paths.escape)}
          onTravel={travel.depart}
        />
        {travel.overlay}
      </>
    );
  }

  if (destination) {
    const { planet, activity } = destination;
    if (!hasTicket) {
      return <TicketRequired planet={planet} activity={activity} navigate={navigate} />;
    }

    return (
      <>
        <planet.Scene
          key={planet.path}
          recipientName={recipientName}
          planetName={planet.name}
          activity={activity}
          navigate={navigate}
          onLanding={travel.onLanding}
        />
        <UniverseReturnButton onReturn={enterUniverse} />
        {travel.overlay}
      </>
    );
  }

  if (!preludeDone) {
    return (
      <ValentinePromptScene
        recipientName={recipientName}
        onStartRealExperience={finishPrelude}
        onSkipToUniverse={() => {
          finishPrelude();
          earnTicket();
        }}
      />
    );
  }

  return <IntroScene worldName={planets[0].name} onEnterUniverse={enterUniverse} />;
}
