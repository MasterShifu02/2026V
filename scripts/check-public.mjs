import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";

const local = join(homedir(), ".minner-private/backup");
const hashes = new Set();
const lines = [];
const hash = data => createHash("sha256").update(data).digest("hex");
for (const folder of ["photos", "audio", "collection", "intro"]) {
  const dir = join(local, folder);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir)) {
    if (/\.(webp|m4a|mp3)$/.test(file)) hashes.add(hash(readFileSync(join(dir, file))));
  }
}
for (const file of ["reasons.txt", "help.txt"]) {
  const path = join(local, file);
  if (existsSync(path)) lines.push(...readFileSync(path, "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean));
}
const story = join(local, "intro/messages.ts");
if (existsSync(story)) {
  for (const match of readFileSync(story, "utf8").matchAll(/desktopTemplate: (\[.*\]),/g)) {
    lines.push(...JSON.parse(match[1]).filter(line => line.length > 18));
  }
}
function check(dir) {
  for (const item of readdirSync(dir, {withFileTypes: true})) {
    const path = join(dir, item.name);
    if (item.isDirectory()) { check(path); continue; }
    if (/(^|\/)(doc|docs|work|test-results|node_modules|supabase|tests|scripts|\.git)(\/|$)|\/(PRIVAT\.md|send_mail\.php|.*\.pem|.*\.key|.*\.map)$/i.test(path)) {
      throw new Error("Lokal fil i offentlig bygg: " + path);
    }
    const data = readFileSync(path);
    if (/\/(StartTheme|UniverseTheme|ValentineDistractVoice)\.mp3$/i.test(path)
      || /\/(la-vie-en-rose|until-i-found-you|i-think-they-call-this-love)\.mp3$|\/workbench-(photo|hint)\.webp$/.test(path)
      || /\/(milk|freia-train|twelve|help-menu|good-morning|dock-of-the-bay)\.m4a$|\/postcards\/.*\.webp$|\/(\.env|\.private-minner)/i.test(path)
      || (hashes.size && hashes.has(hash(data)))
      || (/\.(html|js|json|map|txt)$/.test(path) && lines.some(line => data.includes(line)))) {
      throw new Error("Mulig privat innhold i " + path);
    }
  }
}
check(process.argv[2] ?? "dist");
console.log("Kontroll av offentlige filer fullført.");
