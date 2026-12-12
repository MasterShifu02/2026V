import type { Activity } from "../planet";

export const expeditionName = "Adi Expedition 33";
export const mapPath = "/hovedside";

export const activities = {
  camp: {
    path: `${mapPath}/camp`,
    title: "Camp // Esquie",
    ticketHint: `Fullfor escape room og bruk billetten i ${expeditionName} for a starte Camp.`
  },
  vault: {
    path: `${mapPath}/badunkadunk-vault`,
    title: "Badunkadunk Vault // Nevron",
    ticketHint: `Fullfor escape room og bruk billetten i ${expeditionName} for a starte hvelvet.`
  },
  finale: {
    path: `${mapPath}/francois-throne`,
    title: "Francois Throne // Finale",
    ticketHint: `Fullfor escape room og bruk billetten i ${expeditionName} for a starte finalen.`
  },
  greeting: {
    path: `${mapPath}/valentines-hilsen`,
    title: "Valentinsdag // Fra Adi"
  }
} as const satisfies Record<string, Activity>;
