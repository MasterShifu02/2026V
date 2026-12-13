// Temporary dates in YYYY-MM format. Keep each id when replacing dates or artwork.
export type Trip = { id: string; country: string; date: string; picture: string };

const trips: Trip[] = [
  { id: "norway", country: "Norge", date: "2023-02", picture: "norge.svg" },
  { id: "denmark", country: "Danmark", date: "2023-06", picture: "denmark.svg" },
  { id: "sweden", country: "Sverige", date: "2023-09", picture: "sweden.svg" },
  { id: "czechia", country: "Tsjekkia", date: "2024-04", picture: "czechia.svg" },
  { id: "poland", country: "Polen", date: "2024-07", picture: "poland.svg" },
  { id: "austria", country: "Østerrike", date: "2025-01", picture: "austria.svg" },
  { id: "spain", country: "Spania", date: "2025-05", picture: "spain.svg" }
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

export function postmark(trip: Trip) {
  return monthYear.format(new Date(trip.date));
}
