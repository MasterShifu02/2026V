export function newSave() {
  return {
    version: 1,
    generation: 0,
    lastVisit: 0,
    universe: { entered: false },
    expedition: { gestral: false, camp: false, vault: false, finale: false },
    minner: {
      gift: false,
      shadowSeen: false,
      fawnSeen: false,
      hearthLit: false,
      carrot: "bag" as "bag" | "carried" | "snow",
      rabbitFed: false,
      // The final step grants both keepsakes atomically, even across a reload.
      snowman: 0,
      snowRoll: 0,
      snowParts: 0,
      drawerUnlocked: false,
      globeAwake: false,
      power: false,
      key: false,
      jacketClue: false,
      unlocked: false,
      decorated: false,
      story: false,
      warp: "",
      stations: [] as string[],
      engraving: "",
      journalDay: 0,
      puzzle: null as number[] | null,
      reasons: [] as string[]
    },
    settings: { paused: false, track: "" }
  };
}
export type GameSave = ReturnType<typeof newSave>;
export type ResetScope = "minner" | "all";

export function validPuzzle(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === 12 &&
    new Set(value).size === 12 &&
    value.every((n) => Number.isInteger(n) && n >= 0 && n < 12)
  );
}

function matches(value: unknown, shape: object) {
  if (!value || typeof value !== "object") return false;
  return Object.entries(shape).every(
    ([key, sample]) => typeof (value as Record<string, unknown>)[key] === typeof sample
  );
}

export function decode(raw: string | null): GameSave | null {
  if (!raw) return null;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  // An older tab must never replace a future version with its own backup.
  if (data?.version > 1) throw new Error("Nyere lagringsformat");
  // Older v1 saves may predate individual Minner activities.
  if (data?.version === 1 && data.minner && typeof data.minner === "object") {
    if (!("journalDay" in data.minner)) data.minner.journalDay = 1;
    if (!("shadowSeen" in data.minner)) data.minner.shadowSeen = false;
    if (!("jacketClue" in data.minner)) data.minner.jacketClue = false;
    if (!("fawnSeen" in data.minner)) data.minner.fawnSeen = false;
    if (!("hearthLit" in data.minner)) data.minner.hearthLit = false;
    if (!("carrot" in data.minner)) data.minner.carrot = "bag";
    if (!("snowman" in data.minner)) data.minner.snowman = 0;
    if (!("snowRoll" in data.minner)) data.minner.snowRoll = 0;
    // Earlier builds put all the twigs and buttons on with the head.
    if (!("snowParts" in data.minner)) data.minner.snowParts = data.minner.snowman >= 3 ? 63 : 0;
    if (!("drawerUnlocked" in data.minner)) data.minner.drawerUnlocked = false;
    if (!("globeAwake" in data.minner)) data.minner.globeAwake = false;
    if (!("rabbitFed" in data.minner)) data.minner.rabbitFed = false;
    if (!("stations" in data.minner)) data.minner.stations = [];
    if (!("engraving" in data.minner)) data.minner.engraving = "";
  }
  const shape = newSave();
  if (
    data?.version !== shape.version ||
    !Number.isSafeInteger(data.generation) ||
    data.generation < 0 ||
    !Number.isSafeInteger(data.lastVisit) ||
    data.lastVisit < 0 ||
    !matches(data.universe, shape.universe) ||
    !matches(data.expedition, shape.expedition) ||
    !matches(data.settings, shape.settings) ||
    !matches(data.minner, shape.minner) ||
    !Number.isSafeInteger(data.minner.journalDay) || data.minner.journalDay < 0 ||
    !Number.isInteger(data.minner.snowman) || data.minner.snowman < 0 || data.minner.snowman > 4 ||
    !Number.isInteger(data.minner.snowRoll) || data.minner.snowRoll < 0 || data.minner.snowRoll > 100 ||
    !Number.isInteger(data.minner.snowParts) || data.minner.snowParts < 0 || data.minner.snowParts > 63 ||
    !["bag", "carried", "snow"].includes(data.minner.carrot) ||
    !Array.isArray(data.minner.stations) ||
    !data.minner.stations.every((id: unknown) => typeof id === "string") ||
    !(data.minner.puzzle === null || validPuzzle(data.minner.puzzle)) ||
    !Array.isArray(data.minner.reasons) ||
    !data.minner.reasons.every((s: unknown) => typeof s === "string")
  )
    return null;
  data.universe = { entered: data.universe.entered };
  // Older saves stored the actual letter. Keep only opaque, numbered references.
  data.minner.reasons = data.minner.reasons.filter((id: string) => /^reason-\d+$/.test(id));
  return data;
}

export function resetSave(previous: GameSave, scope: ResetScope): GameSave {
  const fresh = newSave();
  const next = scope === "all" ? fresh : { ...previous, minner: fresh.minner };
  // Invalidate pending actions in other tabs, including tabs in the back/forward cache.
  return { ...next, generation: previous.generation + 1, settings: previous.settings };
}
