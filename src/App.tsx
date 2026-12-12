import { useEffect } from "react";
import { useGameSave, updateSave } from "./shared/storage/gameSave";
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
  const { universe } = useGameSave();
  const resume = unlocked && universe.entered && pathname === withBase(paths.start);
  useEffect(() => {
    if (resume) navigate(paths.universe, true);
  }, [resume, navigate]);

  if (!unlocked) return <AccessCodeGate onUnlock={unlock} />;

  const destination = findDestination(pathname);
  const enterUniverse = () => navigate(paths.universe);
  const earnTicket = () => updateSave({ universe: { prelude: true, entered: true, ticket: true } });

  if (pathname === withBase(paths.escape)) {
    return (
      <BlackHoleEscapeRoom
        recipientName={recipientName}
        singlePlanetName={planets.length === 1 ? planets[0].name : undefined}
        showDevSkip={siteConfig.enableDevEscapeSkip && (
          import.meta.env.DEV || ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)
        )}
        onSolved={earnTicket}
        onEscapeCompleted={() => {
          earnTicket();
          enterUniverse();
        }}
      />
    );
  }

  if (pathname === withBase(paths.universe) || resume) {
    return (
      <>
        <UniverseScene
          recipientName={recipientName}
          planets={planets}
          hasAccessKey={universe.ticket}
          onRequestAccessKey={() => navigate(paths.escape)}
          onTravel={travel.depart}
        />
        {travel.overlay}
      </>
    );
  }

  if (destination) {
    const { planet, activity } = destination;
    if (!universe.ticket) {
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

  if (!universe.prelude) {
    return (
      <ValentinePromptScene
        recipientName={recipientName}
        onStartRealExperience={() => updateSave({ universe: { prelude: true } })}
        onSkipToUniverse={() => updateSave({ universe: { prelude: true, ticket: true } })}
      />
    );
  }

  return <IntroScene worldName={planets[0].name} onEnterUniverse={enterUniverse} />;
}
