// Saved stations use the id. Include a day when two stops share a month.
export type Trip = {
  id: string;
  country: string;
  date: string;
  picture: string;
  focus?: string;
  wideFocus?: string;
};

const trips: Trip[] = [
  { id: "norway", country: "Norge", date: "2024-05", picture: "norge.svg", wideFocus: "50% 74%" },
  { id: "spain", country: "Spania", date: "2024-06", picture: "spain.svg", focus: "50% 100%", wideFocus: "50% 78%" },
  { id: "czechia", country: "Tsjekkia", date: "2024-08-06", picture: "czechia.svg", focus: "50% 80%", wideFocus: "50% 70%" },
  { id: "austria", country: "Østerrike", date: "2024-08-09", picture: "austria.svg", focus: "63% 50%" },
  { id: "denmark", country: "Danmark", date: "2025-01", picture: "denmark.svg", focus: "50% 100%", wideFocus: "50% 78%" },
  { id: "poland", country: "Polen", date: "2026-01", picture: "poland.svg" },
  { id: "sweden", country: "Sverige", date: "2026-09", picture: "sweden.svg", focus: "68% 50%" }
];

export const timeline = [...trips].sort((a, b) => a.date.localeCompare(b.date));

export function shuffledCards() {
  const cards = [...timeline];
  // Every card starts out of place. Closing the compartment won't alter its solution.
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

const monthYear = new Intl.DateTimeFormat("nb-NO", {
  month: "short",
  year: "numeric",
  timeZone: "UTC"
});

const dayMonthYear = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
});

export function postmark(trip: Trip) {
  const format = trip.date.length === 10 ? dayMonthYear : monthYear;
  return format.format(new Date(trip.date));
}
