import { scarfFrame, type Breeze } from "./scarf";

// Sitting and sleeping poses share the same anchor between Freia's paws.
const sittingViews = {
  south: { row: 0, col: 0, size: 95, x: 48, y: 87 },
  happy: { row: 0, col: 1, size: 95, x: 48, y: 87 },
  side:  { row: 1, col: 0, size: 91, x: 45, y: 87 },
  north: { row: 1, col: 1, size: 91, x: 48, y: 87 }
};

export function sit(c: CanvasRenderingContext2D, sheet: HTMLImageElement, pose: keyof typeof sittingViews, hop = 0, breeze?: Breeze) {
  const { row, col, size, x, y } = sittingViews[pose];
  const cell = sheet.naturalWidth / 2;
  scarfFrame(c, sheet, col, row, cell, size, -x, -y - hop, breeze);
}

// Bounds in freia-sleep.webp, display width and overhang over the box rim.
export const sleepFrames = {
  curled:  [16, 31, 233, 195, 84, 12],
  belly:   [270, 6, 220, 234, 74, 17],
  chin:    [513, 57, 250, 154, 94, 10],
  peek:    [17, 285, 233, 199, 84, 12],
  yawn:    [262, 260, 213, 235, 73, 9],
  stretch: [512, 250, 247, 244, 86, 18]
};
