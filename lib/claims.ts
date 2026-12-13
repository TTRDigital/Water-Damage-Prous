/**
 * Claims the client says are not his: "BBB A+", every "1,000+" / "more than
 * 1,000" line and "fastest, most trusted". The built-in content (lib/data) no
 * longer has them; the Sanity values still do until they are changed in /cms,
 * and Sanity's values show first. So the merged content is cleaned here:
 *
 * - known sentences are cut the same way as in lib/data;
 * - a stat cell that still holds a claim takes the built-in cell at the same
 *   place (or is dropped when there is none); a badge that does is dropped;
 * - any other text that still holds a claim takes the built-in text.
 *
 * Once /cms no longer has the words this changes nothing.
 */
const CLAIM = /BBB|fastest, most trusted|1,000\+|more than 1,000/;

export const hasUnverifiedClaim = (v: unknown): boolean => typeof v === "string" && CLAIM.test(v);

/** The sentences PR #21 shortened in lib/data, so the CMS copy reads the same. */
const CUTS: [RegExp, string][] = [
  [/We[’']ve restored more than 1,000 homes and businesses across the DMV, and our /g, "Our "],
  [/ — and we[’']ve restored more than 1,000 homes and businesses across the DMV\./g, "."],
  [/1,000\+ homes restored, 5-star rated\./g, "We document the damage and bill your insurance directly."],
];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** True when the value (or anything inside it) still holds a claim. */
function holdsClaim(v: unknown): boolean {
  if (typeof v === "string") return hasUnverifiedClaim(v);
  if (Array.isArray(v)) return v.some(holdsClaim);
  if (isObj(v)) return Object.values(v).some(holdsClaim);
  return false;
}

const cut = (s: string): string => CUTS.reduce((t, [re, to]) => t.replace(re, to), s);

function cleanText(s: string, fallback: unknown): string {
  if (!hasUnverifiedClaim(s)) return s;
  const t = cut(s);
  if (!hasUnverifiedClaim(t)) return t;
  return typeof fallback === "string" && !hasUnverifiedClaim(fallback) ? fallback : "";
}

/** Pairs each section with the built-in section of the same type in the same order (e.g. the page's second "proof" section). */
function pairSections(list: unknown[], fallback: unknown[]): unknown[] {
  const seen = new Map<string, number>();
  return list.map((s) => {
    const type = isObj(s) && typeof s._type === "string" ? s._type : "";
    const n = seen.get(type) ?? 0;
    seen.set(type, n + 1);
    return fallback.filter((f) => isObj(f) && f._type === type)[n];
  });
}

function cleanList(list: unknown[], fallback: unknown): unknown[] {
  const fb = Array.isArray(fallback) ? fallback : [];
  // Sections pair by type (the built-in ones carry _type); other lists (stat cells, which carry a CMS _type of their own) pair by place.
  const typed = fb.some((x) => isObj(x) && typeof x._type === "string");
  const pairs = typed ? pairSections(list, fb) : list.map((_, i) => fb[i]);
  const out: unknown[] = [];
  list.forEach((item, i) => {
    const f = pairs[i];
    // A badge or a stat cell: swap the whole item, never leave half of it.
    if (typeof item === "string" || (isObj(item) && Object.values(item).some((v) => typeof v === "string" && hasUnverifiedClaim(cut(v))))) {
      if (typeof item === "string") {
        // A badge: cut what can be cut, else drop it (badges are not paired by place).
        const t = cleanText(item, null);
        if (t) out.push(t);
      } else if (f !== undefined && !holdsClaim(f)) out.push(f);
      return;
    }
    out.push(dropUnverifiedClaims(item, f));
  });
  return out;
}

/** Returns the value without the claims; `fallback` is the built-in content at the same place. */
export function dropUnverifiedClaims<T>(value: T, fallback?: unknown): T {
  if (!holdsClaim(value)) return value;
  if (typeof value === "string") return cleanText(value, fallback) as T;
  if (Array.isArray(value)) return cleanList(value, fallback) as T;
  if (isObj(value)) {
    const fb = isObj(fallback) ? fallback : {};
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, dropUnverifiedClaims(v, fb[k])])) as T;
  }
  return value;
}
