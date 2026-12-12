export type EscapeRiddle = {
  id: string;
  question: string;
  hint: string;
  answers: string[];
};

export const escapeRiddles: EscapeRiddle[] = [
  {
    id: "first-date",
    question: "2 + 2?",
    hint: "Tell til fire.",
    answers: ["4"]
  },
  {
    id: "where-first-date",
    question: "2 + 2?",
    hint: "Tell til fire.",
    answers: ["4"]
  },
  {
    id: "song",
    question: "2 + 2?",
    hint: "Tell til fire.",
    answers: ["4"]
  },
  {
    id: "nickname",
    question: "2 + 2?",
    hint: "Tell til fire.",
    answers: ["4"]
  },
  {
    id: "memory",
    question: "2 + 2?",
    hint: "Tell til fire.",
    answers: ["4"]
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
