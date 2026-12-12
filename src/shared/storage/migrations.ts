import { newSave, validPuzzle } from "./schema";

const localKeys = {
  gift: "ani_minner_freia_gift",
  power: "ani_minner_power",
  story: "ani_minner_music_box_story_v2",
  warp: "ani_minner_winter_warp_seen",
  paused: "ani_music_paused"
};
const tabKeys = {
  prelude: "ani_prelude_completed",
  escape: "ani_escape_completed",
  ticket: "ani_escape_ticket_granted",
  gestral: "ani_gestral_stone_granted",
  camp: "ani_camp_mission_completed",
  vault: "ani_vault_mission_completed",
  finale: "ani_final_mission_completed",
  key: "ani_minner_music_box_key",
  unlocked: "ani_minner_music_box_unlocked",
  decorated: "ani_minner_house_lights",
  puzzle: "ani_minner_puzzle_v1",
  reasons: "ani_minner_reasons",
  track: "ani_map_music_track"
};

// Only import once, before the first versioned save exists. An old session
// left open in another tab cannot subsequently undo a reset.
export function readLegacy() {
  const save = newSave();
  const local = (key: keyof typeof localKeys) => localStorage.getItem(localKeys[key]);
  const tab = (key: keyof typeof tabKeys) => {
    try {
      return sessionStorage.getItem(tabKeys[key]);
    } catch {
      return null;
    }
  };
  const { expedition, minner, universe, settings } = save;
  expedition.gestral = tab("gestral") === "granted";
  expedition.camp = tab("camp") === "completed";
  expedition.vault = tab("vault") === "completed";
  expedition.finale = tab("finale") === "completed";
  minner.power = local("power") === "restored";
  minner.gift = local("gift") === "opened" || minner.power;
  minner.story = local("story") === "read";
  minner.warp = local("warp") ?? "";
  minner.decorated = tab("decorated") === "completed";
  minner.unlocked = tab("unlocked") === "completed";
  minner.key = tab("key") === "granted" || minner.unlocked;
  const pieces = tab("puzzle")?.split(",").map(Number);
  if (validPuzzle(pieces)) {
    minner.puzzle = pieces;
    if (pieces.every((piece, i) => piece === i)) minner.decorated = true;
  }
  minner.reasons = tab("reasons")?.split("\n").filter(Boolean) ?? [];
  settings.paused = local("paused") === "true";
  settings.track = tab("track") ?? "";

  // Older sessions could lose their ticket when the tab closed, even
  // though their planet progress still proves that they had one.
  universe.ticket =
    tab("ticket") === "granted" ||
    tab("escape") === "completed" ||
    Object.values(expedition).some(Boolean) ||
    minner.gift ||
    !!minner.warp ||
    minner.story ||
    minner.key ||
    !!minner.puzzle ||
    minner.decorated;
  universe.entered = universe.ticket;
  universe.prelude = universe.entered || tab("prelude") === "completed";
  return save;
}

export function retireLegacy() {
  for (const key of Object.values(localKeys)) localStorage.removeItem(key);
  try {
    for (const key of Object.values(tabKeys)) sessionStorage.removeItem(key);
  } catch {
    /* Session storage is optional. */
  }
}
