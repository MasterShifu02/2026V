import { personalize } from "../../../app/profile";
export const gestralDialogue = {
  title: "En Gestral stopper deg ved portalen",
  lines: [
    {
      speaker: "Gestral",
      text: personalize("Hjelp!. Francois har kidnappet vår helt Adi. Francois mistet sine tre favoritt-steiner, og han slipper ikke Adi fri før han får alle tilbake.")
    },
    {
      speaker: "Gestral",
      text: "Jeg har en av steinene. Den gir jeg til deg nå. De to siste må du finne selv."
    },
    {
      speaker: "Gestral",
      text: personalize("Når du har alle tre, gå til Francois Throne og krev Adi fri!")
    }
  ]
} as const;
