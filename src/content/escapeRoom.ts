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

export const escapeReward = {
  heading: "Du klarte det, min stjerne!",
  message: "Du rymte ut av det sorte hullet, og i handa di ligger inngangsbilletten.",
  ticketLabel: "INNGANGSBILLETT",
  ticketValue: "Gyldig for adgang til Adi Expedition 33"
} as const;
