import { paths } from "../app/siteConfig";
import { withBase } from "../shared/basePath";
import { adiExpedition } from "./adi-expedition";
import { minner } from "./minner";
import type { Activity, Planet } from "./planet";

// Add new planets here. The intro mentions the first planet.
export const planets: readonly Planet[] = [adiExpedition, minner];

type Destination = { planet: Planet; activity: Activity | null };
const destinations = new Map<string, Destination>();
const reserved = new Set(Object.values(paths).map(withBase));

function register(planet: Planet, activity: Activity | null, path = activity?.path ?? planet.path) {
  const url = withBase(path);
  if (destinations.has(url) || reserved.has(url)) {
    throw new Error(`Flere sider bruker samme adresse: ${path}`);
  }

  destinations.set(url, { planet, activity });
}

for (const planet of planets) {
  register(planet, null);
  for (const alias of planet.aliases ?? []) register(planet, null, alias);
  for (const activity of planet.activities ?? []) register(planet, activity);
}

export function findDestination(pathname: string) {
  return destinations.get(pathname);
}
