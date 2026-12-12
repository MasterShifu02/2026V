export type EscapeRiddle = {
  id: string;
  question: string;
  hint: string;
  answers: string[];
};

export const escapeRiddles: EscapeRiddle[] = [
  {
    id: "first-date",
    question: "Hvilken dato var ble vi sammen? (format: DD.MM.AAAA)",
    hint: "Tips: skriv med punktum mellom dag, maned og ar.",
    answers: ["01.03.2024"]
  },
  {
    id: "where-first-date",
    question: "Hvor var våres første date?",
    hint: "Tips: Village.",
    answers: ["Kino"]
  },
  {
    id: "song",
    question: "Hvilken sang forbindes mest med oss?",
    hint: "Tips: bruk sangtittelen, ikke artistnavnet.",
    answers: ["Misty Mountains"]
  },
  {
    id: "nickname",
    question: "Hva er kallenavnet mitt pa deg?",
    hint: "Tips: det er navnet jeg bruker nar jeg er ekstra glad i deg.",
    answers: ["Sugarbomb", "SugarBomb"]
  },
  {
    id: "memory",
    question: "Hva var den forste filmen vi sa sammen?",
    hint: "Tips: skriv filmtittel.",
    answers: ["The Ridiculous 6"]
  }
];

export function createEscapeReward(singlePlanetName?: string) {
  const message = "Du rymte ut av det sorte hullet, og i handa di ligger inngangsbilletten.";

  return {
    heading: "Du klarte det, min stjerne!",
    message: singlePlanetName
      ? `${message} Du svever na i et tomt univers med bare stjerner, og langt borte glitrer spilleparken ${singlePlanetName}.`
      : `${message} Mellom stjernene ser du flere planeter du kan utforske.`,
    ticketLabel: "INNGANGSBILLETT",
    ticketValue: `Gyldig for adgang til ${singlePlanetName ?? "alle planetene"}`,
    nextStep: singlePlanetName
      ? `Ta med billetten videre. Den ma brukes ved planet-porten til ${singlePlanetName}.`
      : "Ta med billetten videre og velg en planet i universet."
  };
}
