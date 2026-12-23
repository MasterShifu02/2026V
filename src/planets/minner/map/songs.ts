import { memories } from "../../../app/profile";
import { client } from "../../../flows/access/private";
import { withBase } from "../../../shared/basePath";

const pending = new Map<string, Promise<string>>();

// Keep large tracks out of login. Prepare on entering the room, record menu
// or bench, so a cached track can still start inside a tap on iPhone.
export function songSource({ file, sample }: { file: string; sample: string }) {
  const profile = memories;
  if (!profile) return withBase("/audio/worlds/minner/" + sample);
  const path = "music/" + file;
  const existing = profile.media.get(path) ?? pending.get(path);
  if (existing) return existing;
  const download = client!.storage.from("minner-collection").download(path).then(({ data, error }) => {
    if (error || !data.size) throw new Error("Kunne ikke hente musikken.");
    const src = URL.createObjectURL(data);
    profile.media.set(path, src);
    return src;
  }).finally(() => pending.delete(path));
  pending.set(path, download);
  return download;
}
