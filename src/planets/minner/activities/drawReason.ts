import { getSave, updateSave } from "../../../shared/storage/gameSave";
import text from "./reasons.txt?raw";

const reasons = [...new Set(text.split("\n").map(line => line.trim()).filter(Boolean))];

export function drawReason() {
  if (!reasons.length) return undefined;

  let shown = getSave().minner.reasons;
  let choices = reasons.filter(reason => !shown.includes(reason));
  if (!choices.length) {
    // Start a new round without repeating the last letter at the boundary.
    const last = shown[shown.length - 1];
    choices = reasons.length === 1 ? reasons : reasons.filter(reason => reason !== last);
    shown = [];
  }

  const next = choices[Math.floor(Math.random() * choices.length)];
  updateSave({ minner: { reasons: [...shown, next] } });
  return next;
}
