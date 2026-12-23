import { names } from "./profile";

export const siteConfig = {
  recipientName: names.recipient,
  seatNumber: "C1",
  pageTitle: "For " + names.recipient,
  introWarpDurationMs: 1400
} as const;

export const paths = {
  start: "/",
  universe: "/univers"
} as const;
