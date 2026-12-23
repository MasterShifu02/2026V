import type { TimedMessage } from "../shared/starfield/timedMessage";

export const originals = { creator: "Adi", recipient: "Ani", pet: "Freia" };
export type Names = typeof originals;
export const namesKey = "minner_guest_names";
export const names = { ...originals };
export type SkyStory = {
  title: string;
  welcome: string;
  messages: TimedMessage[];
  winterNote?: string;
  expeditionNote?: string;
  barcode?: string;
  barcodeLabel?: string;
};
export type Memories = { sky: SkyStory; media: Map<string, string>; reasons: string[]; help: string[]; playlist: string[] };
export let memories: Memories | undefined;

// Set once, before importing the game. Changing profiles reloads all scenes.
export function setProfile(guest: Names, content?: Memories) {
  Object.assign(names, content ? originals : guest);
  memories = content;
}

export function guestNames(): Names | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(namesKey) ?? "null");
    if (data && Object.keys(originals).every(key =>
      typeof data[key] === "string" && data[key].trim() && data[key].length <= 18)) {
      return { creator: data.creator, recipient: data.recipient, pet: data.pet };
    }
  } catch { /* The game also works without persistent storage. */ }
}

export function personalize(text: string) {
  return text.replace(/\b(Adi|Ani|Freia)(s?)\b/g, (_, name, suffix) => {
    const value = name === "Adi" ? names.creator : name === "Ani" ? names.recipient : names.pet;
    return value + (suffix && /[sxz]$/i.test(value) ? "’" : suffix);
  });
}
