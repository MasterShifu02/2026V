import { personalize } from "../../app/profile";
import type { Activity } from "../planet";

export const expeditionName = personalize("Adi Expedition 33");
export const mapPath = "/hovedside";

export const activities = {
  camp: {
    path: `${mapPath}/camp`,
    title: "Camp // Esquie",
  },
  vault: {
    path: `${mapPath}/badunkadunk-vault`,
    title: "Badunkadunk Vault // Nevron",
  },
  finale: {
    path: `${mapPath}/francois-throne`,
    title: "Francois Throne // Finale",
  },
  greeting: {
    path: `${mapPath}/valentines-hilsen`,
    title: personalize("Valentinsdag // Fra Adi")
  }
} as const satisfies Record<string, Activity>;
