import type { Page } from "@playwright/test";
import type { GameSave } from "../src/shared/storage/schema";

export function readSave(page: Page): Promise<GameSave> {
  return page.evaluate(() => JSON.parse(localStorage.getItem("ani_2026_universe")!));
}
