import { memories } from "../../../app/profile";
import { getSave, updateSave } from "../../../shared/storage/gameSave";
import text from "./reasons.txt?raw";

const reasons = [...new Set((memories?.reasons ?? text.split("\n")).map(line => line.trim()).filter(Boolean))];
const ids = reasons.map((_, i) => "reason-" + i);

export function drawReason() {
  if (!ids.length) return undefined;
  let shown = getSave().minner.reasons;
  let choices = ids.filter(id => !shown.includes(id));
  if (!choices.length) {
    const last = shown[shown.length - 1];
    choices = ids.length === 1 ? ids : ids.filter(id => id !== last);
    shown = [];
  }
  const next = choices[Math.floor(Math.random() * choices.length)];
  updateSave({ minner: { reasons: [...shown, next] } });
  return reasons[ids.indexOf(next)];
}
