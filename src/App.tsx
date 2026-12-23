import { useEffect } from "react";
import { useGameSave } from "./shared/storage/gameSave";
import { paths, siteConfig } from "./app/siteConfig";
import { useNavigation } from "./app/useNavigation";
import { IntroScene } from "./flows/intro/IntroScene";
import { findDestination, planets } from "./planets/registry";
import { withBase } from "./shared/basePath";
import { UniverseReturnButton } from "./universe/UniverseReturnButton";
import { UniverseScene } from "./universe/UniverseScene";
import { useTravel } from "./universe/travel/useTravel";
import { SoundtrackContext, usePlanetMusic } from "./planets/usePlanetMusic";

const { recipientName } = siteConfig;

export default function App() {
  const { pathname, navigate } = useNavigation();
  const travel = useTravel(navigate);
  const { universe } = useGameSave();
  const destination = findDestination(pathname);
  const visiting = travel.planet ?? destination?.planet;
  const music = usePlanetMusic(visiting?.soundtrack);
  const resume = universe.entered && pathname === withBase(paths.start) && location.hash !== "#intro";
  useEffect(() => {
    if (resume) navigate(paths.universe, true);
  }, [resume, navigate]);

  const enterUniverse = () => navigate(paths.universe);
  if (pathname === withBase(paths.universe) || resume) {
    return (
      <>
        <UniverseScene
          recipientName={recipientName}
          planets={planets}
          onTravel={trip => {
            music.start(trip.planet.soundtrack);
            travel.depart(trip);
          }}
        />
        {travel.overlay}
      </>
    );
  }

  if (destination) {
    const { planet, activity } = destination;

    return (
      <>
        <SoundtrackContext.Provider value={music.interrupt}>
          <planet.Scene
            key={planet.path}
            recipientName={recipientName}
            planetName={planet.name}
            activity={activity}
            navigate={navigate}
            onLanding={travel.onLanding}
          />
        </SoundtrackContext.Provider>
        <UniverseReturnButton onReturn={enterUniverse} />
        {travel.overlay}
      </>
    );
  }

  return <IntroScene onEnterUniverse={() => navigate(paths.universe, true)} />;
}
