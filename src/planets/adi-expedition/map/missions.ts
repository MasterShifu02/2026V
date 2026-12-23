export const missions = [
  {
    id: "camp",
    title: "Camp",
    zoneName: "Camp Outskirts",
    stoneName: "Aether Stone",
    positionX: "70%",
    positionY: "62%",
    labelSide: "right"
  },
  {
    id: "vault",
    title: "Badunkadunk Vault",
    zoneName: "Lumiere Arkiv",
    stoneName: "Chrono Stone",
    positionX: "47%",
    positionY: "38%",
    labelSide: "left"
  },
  {
    id: "finale",
    title: "Francois Throne",
    zoneName: "Rift Citadel",
    stoneName: "Siste oppgjor",
    positionX: "25%",
    positionY: "76%",
    labelSide: "right"
  }
] as const;

export type Mission = (typeof missions)[number];
export type MissionId = Mission["id"];
