import { createClient } from "@supabase/supabase-js";
import { memories, type Memories } from "../../app/profile";
import { withBase } from "../../shared/basePath";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const storageKey = "minner_auth";
export const client = url && key?.startsWith("sb_publishable_") ? createClient(url, key, {
  auth: { storageKey, detectSessionInUrl: false },
  global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) }
}) : undefined;

const recordings = ["milk", "help-menu", "freia-train", "good-morning", "twelve"];
const photos = ["norway", "spain", "czechia", "austria", "denmark", "poland", "sweden"];
const files = [
  ...recordings.map(name => "audio/" + name + ".m4a"),
  "sky/intro.mp3", "sky/universe.mp3",
  "puzzle/front.webp", "puzzle/back.webp",
  ...photos.map(name => "photos/" + name + ".webp")
];

// The database and private bucket both check membership. No public or signed URLs.
async function readMemories(): Promise<Memories> {
  const db = client!;
  const { data, error } = await db.from("minner_content").select("reasons,help,playlist,sky").single();
  const valid = (lines: unknown): lines is string[] =>
    Array.isArray(lines) && lines.length > 0 && lines.every(s => typeof s === "string" && s.trim());
  const sky = data?.sky;
  if (!sky || typeof sky.title !== "string" || typeof sky.welcome !== "string" ||
      !Array.isArray(sky.messages) || !sky.messages.length ||
      !sky.messages.every((item: Record<string, unknown>) => item &&
        Number.isFinite(item.start) && Number.isFinite(item.yOffset) &&
        typeof item.persistent === "boolean" && valid(item.desktop) && valid(item.mobile))) {
    throw new Error("Kunne ikke hente stjernehimmelen.");
  }
  if (error || !valid(data?.playlist) || data.playlist.length !== 4 || !valid(data?.reasons) || !valid(data?.help) || data.help.length !== 4) {
    throw new Error("Minnene er ikke tilgjengelige.");
  }
  const blobs = await Promise.all(files.map(async file => {
    const bucket = (file.startsWith("puzzle/") || file.startsWith("sky/")) ? "minner-collection" : "minner-private";
    const result = await db.storage.from(bucket).download(file);
    if (result.error || !result.data.size) throw new Error("Kunne ikke hente alle minnene.");
    return result.data;
  }));
  const media = new Map(files.map((file, i) => [file, URL.createObjectURL(blobs[i])]));
  return { sky, media, reasons: data.reasons, help: data.help, playlist: data.playlist };
}

export async function restore() {
  if (!client) return;
  const { data } = await client.auth.getSession();
  if (!data.session) return;
  return readMemories();
}

let signingOut = false;

function hideMemories() {
  document.getElementById("root")?.replaceChildren();
  memories?.media.forEach(src => URL.revokeObjectURL(src));
}

function leavePrivate() {
  if (signingOut) return;
  hideMemories();
  location.replace(withBase("/"));
}

export async function signOut() {
  if (signingOut) return;
  // Supabase emits SIGNED_OUT before sending the server request for local
  // sign-out. Hide private content immediately, but wait before navigating.
  signingOut = true;
  hideMemories();
  try { await client?.auth.signOut({ scope: "local" }); }
  finally {
    try { localStorage.removeItem(storageKey); } catch { /* storage disabled */ }
    location.replace(withBase("/"));
  }
}

export function watchPrivateSession() {
  if (!client) return;
  client.auth.onAuthStateChange((_event, session) => {
    if (!session) leavePrivate();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
  });
  window.addEventListener("storage", event => {
    if ((event.key === storageKey && !event.newValue) || event.key === null) leavePrivate();
  });
}
