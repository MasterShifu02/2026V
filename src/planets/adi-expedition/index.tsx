import { memories } from "../../app/profile";
import { LockedPage } from "../../shared/LockedPage";
import { usePageTitle } from "../../shared/usePageTitle";
import { updateSave, useGameSave } from "../../shared/storage/gameSave";
import type { Planet, PlanetProps } from "../planet";
import { activities, expeditionName, mapPath } from "./activities";
import { GestralBriefingScene } from "./briefing/GestralBriefingScene";
import { CampMission } from "./camp/CampMission";
import { FrancoisFinalMission } from "./finale/FrancoisFinalMission";
import { ValentineCongratsScene } from "./greeting/ValentineCongratsScene";
import { ExpeditionMap } from "./map/ExpeditionMap";
import { BadunkadunkVaultMission } from "./vault/BadunkadunkVaultMission";
import "./stone-warp.css";

export const adiExpedition: Planet = {
  name: expeditionName,
  badge: "E33",
  path: mapPath,
  ticketNote: memories?.sky.expeditionNote ?? "Eventyret begynner her.",
  activities: Object.values(activities),
  Scene: AdiExpedition
};

function AdiExpedition({ recipientName, planetName, activity, navigate }: PlanetProps) {
  const { gestral: hasGestralStone, camp, vault, finale } = useGameSave().expedition;
  const hasAllThreeStones = hasGestralStone && camp && vault;
  const backToMap = () => navigate(mapPath);

  usePageTitle(activity?.title ?? (hasGestralStone ? planetName : `Gestral Briefing // ${planetName}`));

  switch (activity?.path) {
    case activities.camp.path:
      return (
        <CampMission
          recipientName={recipientName}
          onBackToPortal={backToMap}
          onMissionCompleted={() => updateSave({ expedition: { camp: true } })}
        />
      );

    case activities.vault.path:
      return (
        <BadunkadunkVaultMission
          recipientName={recipientName}
          onBackToPortal={() => {
            // The portal button awards the stone, even if the dialogue was skipped.
            updateSave({ expedition: { vault: true } });
            backToMap();
          }}
        />
      );

    case activities.finale.path:
      if (!hasAllThreeStones) {
        return (
          <LockedPage
            eyebrow="Finale Låst"
            heading="Tre steiner kreves"
            story="Skaff Gestral Stone, Aether Stone og Chrono Stone for a ga inn i Francois Throne."
            action="Til portal-kartet"
            path={mapPath}
            navigate={navigate}
          />
        );
      }
      return (
        <FrancoisFinalMission
          recipientName={recipientName}
          onMissionCompleted={() => {
            updateSave({ expedition: { finale: true } });
            navigate(activities.greeting.path);
          }}
        />
      );

    case activities.greeting.path:
      if (!finale) {
        return (
          <LockedPage
            eyebrow="Sekvens Låst"
            heading="Fullfor finale-oppdraget forst"
            story="Overlever de tre steinene til Francois for a lase opp denne siden."
            action="Til Francois Throne"
            path={activities.finale.path}
            navigate={navigate}
          />
        );
      }
      return <ValentineCongratsScene recipientName={recipientName} onBackToPortal={backToMap} />;
  }

  if (!hasGestralStone) {
    return (
      <GestralBriefingScene
        recipientName={recipientName}
        worldName={planetName}
        onAcceptFirstStone={() => updateSave({ expedition: { gestral: true } })}
      />
    );
  }

  return (
    <ExpeditionMap
      recipientName={recipientName}
      worldName={planetName}
      completed={{ camp, vault, finale }}
      hasAllThreeStones={hasAllThreeStones}
      onStartMission={(id) => navigate(activities[id].path)}
    />
  );
}
