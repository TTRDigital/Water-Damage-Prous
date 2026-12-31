/**
 * Photo swaps seed plan (TTR-6226 for Water Damage Pro; the same shape as Alpha's, Capital's and Diamond's): for each built-in section page, the site photos
 * its sections show, in order, from the built-in copy (lib/data/pages.ts) the pages fall back to, so TTR OS can seed each page's photoSwaps document with
 * them. Read only; it writes content/photo-swaps-plan.json.
 *   node --experimental-strip-types --no-warnings scripts/photo-swaps-plan.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fallbackPages } from "../lib/data/pages.ts";
import { photosOn } from "../lib/photo-swaps.ts";

const plan: Record<string, { from: string; file: string }[]> = {};
for (const p of [...fallbackPages].sort((a, b) => a.slug.localeCompare(b.slug))) {
  const photos = photosOn(p.sections);
  if (photos.length) plan[p.slug ? `/${p.slug}/` : "/"] = photos.map((src) => ({ from: src, file: src }));
}
mkdirSync("content", { recursive: true });
writeFileSync("content/photo-swaps-plan.json", JSON.stringify(plan, null, 1) + "\n");
console.log(`${Object.keys(plan).length} pages, ${Object.values(plan).reduce((n, l) => n + l.length, 0)} photos`);
