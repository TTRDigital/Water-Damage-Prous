import type { Img } from "@/lib/types";
import { photo, type PhotoKey } from "@/lib/photos";

/**
 * Photos for sections whose items have none of their own (services, process steps, the insurance band, the
 * inquiry band): the business's photo that fits each item's title (lib/photos.ts), never the same photo twice
 * in one section. First matching rule wins; later candidates are used when the first is taken.
 */
const RULES: [RegExp, PhotoKey[]][] = [
  [/flood|basement/i, ["flood-house", "kitchen-extract"]],
  [/sewage|biohazard|contamin|toilet|drain/i, ["containment", "extract-navy"]],
  [/fire|smoke|soot/i, ["fire-room", "fire-house"]],
  [/storm|tree|wind|roof|tarp|debris|exterior/i, ["storm-tree", "storm-van"]],
  [/commercial|business|office|warehouse|reopen|industrial|retail|medical|propert/i, ["office-dry", "hall-dry"]],
  [/insurance|claim|bill|adjuster|estimate|scope|pricing|advoca|point of contact|paperwork|file/i, ["consult", "inspect"]],
  [/document|assess|inspect|moisture|mapping|monitor|thermal|detect|meet/i, ["inspect", "consult"]],
  [/extract|standing|pump|removal|truck|submersible/i, ["extract-orange", "kitchen-extract", "extract-navy"]],
  [/dry|dehumid/i, ["hall-dry", "equipment"]],
  [/clean|sanitiz|odor|mold|containment|phased|antimicrob/i, ["containment", "hall-dry"]],
  [/equipment|electronics|contents/i, ["equipment"]],
  [/emergency|24\/7|call|response|respond|fast|available|stop/i, ["night-van", "kitchen-extract"]],
  [/water damage|leak|pipe|appliance|water heater/i, ["extract-navy", "extract-orange"]],
  [/repair|rebuild|reconstruct|restor|walk|relax|family|local|team|certified|iicrc/i, ["team", "extract-navy"]],
];

const ORDER: PhotoKey[] = [
  "extract-navy",
  "extract-orange",
  "inspect",
  "night-van",
  "hall-dry",
  "consult",
  "kitchen-extract",
  "containment",
  "team",
  "equipment",
  "storm-tree",
  "fire-room",
  "office-dry",
  "flood-house",
  "storm-van",
  "fire-house",
];

export function photoKeysFor(titles: string[], exclude: PhotoKey[] = []): PhotoKey[] {
  const used = new Set<PhotoKey>(exclude);
  return titles.map((t) => {
    const candidates = RULES.filter(([re]) => re.test(t)).flatMap(([, keys]) => keys);
    const key = candidates.find((k) => !used.has(k)) ?? ORDER.find((k) => !used.has(k)) ?? candidates[0] ?? "extract-navy";
    used.add(key);
    return key;
  });
}

/** `exclude`: photos a neighbouring section already shows (e.g. the inquiry band's crew at night). */
export function photosFor(titles: string[], sizes: string, exclude: PhotoKey[] = []): Img[] {
  return photoKeysFor(titles, exclude).map((k) => photo(k, { sizes }));
}
