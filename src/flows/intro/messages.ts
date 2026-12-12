import type { TimedMessage } from "../../shared/starfield/timedMessage";

type MessageTemplate = Omit<TimedMessage, "desktop" | "mobile"> & {
  desktopTemplate: string[];
  mobileTemplate: string[];
};

const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    start: 0,
    yOffset: 0,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: false
  },
  {
    start: 500,
    yOffset: 0,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: false
  },
  {
    start: 1000,
    yOffset: 0,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: false
  },
  {
    start: 1500,
    yOffset: 0,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: false
  },
  {
    start: 2000,
    yOffset: 0,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: false
  },
  {
    start: 2500,
    yOffset: 0,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: true
  },
  {
    start: 2750,
    yOffset: 60,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: true
  },
  {
    start: 3000,
    yOffset: 120,
    desktopTemplate: ["Velkommen til universet"],
    mobileTemplate: ["Velkommen til universet"],
    persistent: true
  }
];

function replaceName(line: string, name: string): string {
  return line.replace(/\{name\}/g, name);
}

export function createMessages(name: string): TimedMessage[] {
  return MESSAGE_TEMPLATES.map((template) => ({
    start: template.start,
    yOffset: template.yOffset,
    persistent: template.persistent,
    desktop: template.desktopTemplate.map((line) => replaceName(line, name)),
    mobile: template.mobileTemplate.map((line) => replaceName(line, name))
  }));
}
