import { useSyncExternalStore } from "react";
import { withBase } from "../basePath";
import { readLegacy, retireLegacy } from "./migrations";
import { decode, newSave, resetSave, type GameSave, type ResetScope } from "./schema";

const originalKey = "ani_2026_universe";
let saveKey = originalKey;
let backupKey = saveKey + "_backup";
type Section = "universe" | "expedition" | "minner" | "settings";
type Patch = { [K in Section]?: Partial<GameSave[K]> } & { lastVisit?: number };
type Status = "saved" | "saving" | "temporary" | "backup" | "unreadable";

let game = newSave();
let status: Status = "saved";
let leaving = false;
let pending: Patch[] = [];
let winterRevision = 0;
let migrating = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(next: Status) {
  status = next;
  listeners.forEach((listener) => listener());
}

export const getSave = () => game;
export const useGameSave = () => useSyncExternalStore(subscribe, getSave);
export const useSaveStatus = () => useSyncExternalStore(subscribe, () => status);
export const useWinterRevision = () => useSyncExternalStore(subscribe, () => winterRevision);

function readDisk() {
  const primary = localStorage.getItem(saveKey);
  const backup = localStorage.getItem(backupKey);
  const save = decode(primary) ?? decode(backup);
  if (!save && (primary !== null || backup !== null)) throw new Error("Uleselig lagring");
  return save;
}

function verifiedWrite(key: string, json: string) {
  localStorage.setItem(key, json);
  if (localStorage.getItem(key) !== json) throw new Error("Lagringen ble ikke bekreftet");
}

function persist(save: GameSave, resetting = false): Status {
  const json = JSON.stringify(save);
  verifiedWrite(saveKey, json);
  try {
    verifiedWrite(backupKey, json);
  } catch {
    // Never roll a confirmed reset back to an older generation.
    if (resetting) localStorage.removeItem(backupKey);
    return "backup";
  }
  if (migrating) {
    retireLegacy();
    migrating = false;
  }
  return "saved";
}

function merge(previous: GameSave, patch: Patch): GameSave {
  return {
    ...previous,
    lastVisit: Math.max(previous.lastVisit, patch.lastVisit ?? 0),
    universe: { ...previous.universe, ...patch.universe },
    expedition: { ...previous.expedition, ...patch.expedition },
    minner: {
      ...previous.minner,
      ...patch.minner,
      // Two tabs can stamp different postcards before seeing each other's update.
      stations: patch.minner?.stations
        ? [...new Set([...previous.minner.stations, ...patch.minner.stations])]
        : previous.minner.stations
    },
    settings: { ...previous.settings, ...patch.settings }
  };
}

// Web Locks serialise read/merge/write across tabs on HTTPS and localhost.
// On older browsers we still re-read the reset generation before each write.
async function exclusive<T>(work: () => T): Promise<T> {
  return navigator.locks ? navigator.locks.request(saveKey, work) : work();
}

function followReset(next: GameSave) {
  leaving = true;
  pending = [];
  window.location.replace(withBase(next.universe.entered ? "/univers" : "/"));
}

function applyLatest(next: GameSave) {
  // The gift and railway initialise their animations when the map mounts.
  if (next.minner.gift !== game.minner.gift || next.minner.power !== game.minner.power) {
    winterRevision++;
  }
  game = next;
}

function syncFromDisk() {
  if (leaving) return;
  try {
    const latest = readDisk();
    if (!latest) return;
    if (latest.generation !== game.generation) return followReset(latest);
    applyLatest(pending.reduce(merge, latest));
    notify(status);
  } catch {
    notify("unreadable");
  }
}

export async function initializeStorage(isPrivate = false) {
  try { sessionStorage.removeItem("ani_minner_reasons"); } catch { /* Optional. */ }
  // Save a snapshot once, before the first guest game can change existing progress.
  const privateKey = originalKey + "_private";
  try {
    await exclusive(() => {
      const previous = readDisk() ?? readLegacy();
      if (!localStorage.getItem(privateKey) && !localStorage.getItem(privateKey + "_backup")) {
        verifiedWrite(privateKey, JSON.stringify(previous));
      }
      if (isPrivate && readDisk()) persist(previous);
    });
  } catch { /* The regular storage checks below report unreadable saves. */ }
  if (isPrivate) {
    saveKey = privateKey;
    backupKey = saveKey + "_backup";
  }
  try {
    await exclusive(() => {
      const latest = readDisk();
      game = latest ?? readLegacy();
      const json = JSON.stringify(game);
      if (!latest && json === JSON.stringify(newSave())) return;
      migrating = !latest;
      if (localStorage.getItem(saveKey) !== json || localStorage.getItem(backupKey) !== json) {
        try {
          status = persist(game);
        } catch {
          status = "temporary";
        }
      }
    });
  } catch {
    status = "unreadable";
  }
  window.addEventListener("storage", (event) => {
    if (event.key === saveKey) syncFromDisk();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncFromDisk();
  });
  // A reload can cancel an outstanding Web Lock request. Use the synchronous
  // storage API for any final pending edits while this page is still alive.
  const finish = () => {
    if (!pending.length || status === "unreadable" || leaving) return;
    try {
      writePending();
    } catch {
      notify("temporary");
    }
  };
  window.addEventListener("pagehide", finish);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) finish();
  });
}

function writePending() {
  if (leaving || status === "unreadable" || (!pending.length && status === "saved")) return;
  const disk = readDisk();
  if (disk && disk.generation !== game.generation) return followReset(disk);
  const updated = disk ? pending.reduce(merge, disk) : game;
  const result = persist(updated);
  pending = [];
  applyLatest(updated);
  notify(result);
}

export async function flushSave() {
  if (leaving || status === "unreadable") return;
  try {
    await exclusive(writePending);
  } catch {
    // Retain the pending changes for a retry, without claiming they are safe.
    notify("temporary");
  }
}

export function updateSave(patch: Patch) {
  if (leaving) return;
  const next = merge(game, patch);
  if (JSON.stringify(game) === JSON.stringify(next)) return;
  game = next;
  if (status === "unreadable") return notify(status);
  pending.push(patch);
  if (status === "saving") return notify(status);
  notify("saving");
  void flushSave();
}

export async function resetProgress(scope: ResetScope) {
  if (leaving || status === "unreadable") return false;
  try {
    return await exclusive(() => {
      if (leaving) return false;
      const disk = readDisk();
      if (disk && disk.generation !== game.generation) {
        followReset(disk);
        return false;
      }
      const current = disk ? pending.reduce(merge, disk) : game;
      const fresh = resetSave(current, scope);
      persist(fresh, true);
      followReset(fresh);
      return true;
    });
  } catch {
    notify("temporary");
    return false;
  }
}
