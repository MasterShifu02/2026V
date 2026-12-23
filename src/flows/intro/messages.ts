import { memories } from "../../app/profile";
import type { TimedMessage } from "../../shared/starfield/timedMessage";

const guestMessages: TimedMessage[] = [
  { start: 0, yOffset: -22, persistent: true,
    desktop: ["Under en himmel av stjerner"], mobile: ["Under en himmel av stjerner"] },
  { start: 90, yOffset: 22, persistent: true,
    desktop: ["venter nye verdener på deg."], mobile: ["venter nye verdener på deg."] }
];

export function createMessages(name: string): TimedMessage[] {
  const personalize = (line: string) => line.replace(/{name}/g, () => name);
  return (memories?.sky.messages ?? guestMessages).map(message => ({
    ...message,
    desktop: message.desktop.map(personalize),
    mobile: message.mobile.map(personalize)
  }));
}
