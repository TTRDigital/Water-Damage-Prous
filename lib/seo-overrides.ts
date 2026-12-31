/**
 * SEO fields kept in this repo instead of the CMS (seo/overrides.json): title, description, canonical, structured data
 * and missing alt text, by page address. TTR OS writes the file by pull request (back-end SEO only); an empty file
 * changes nothing. Never the words, pictures or layout on a page.
 */
import file from "../seo/overrides.json" with { type: "json" };
import { pageKey } from "./page-key.ts";

type Node = Record<string, unknown>;
export type SeoOverride = {
  title?: string;
  description?: string;
  canonical?: string;
  /** All of the page's structured data as one JSON text: printed in place of every block the site prints on that page. */
  jsonLd?: string;
  /** Alt text by picture address, as the page prints it (or as the CMS stores it). */
  alt?: Record<string, string>;
};
export type SeoOverrides = { version: number; note?: string; pages: Record<string, SeoOverride> };

export const overrides: SeoOverrides = file;

/** The page's entry, with or without the slash at the end of its address. */
export function overrideFor(path: string, from: SeoOverrides = overrides): SeoOverride {
  const key = pageKey(path);
  return Object.entries(from.pages).find(([p]) => pageKey(p) === key)?.[1] ?? {};
}

const isNode = (v: unknown): v is Node => !!v && typeof v === "object" && !Array.isArray(v);
/** No ratings or reviews in this site's structured data (the same rule as the site's own blocks). */
const RATING = /^(aggregateRating|review|reviews)$/;
const hasRating = (v: unknown): boolean =>
  Array.isArray(v) ? v.some(hasRating) : isNode(v) && Object.entries(v).some(([k, x]) => RATING.test(k) || x === "AggregateRating" || x === "Review" || hasRating(x));
/** One block: a typed node, or an @graph of typed nodes. */
const validBlock = (b: unknown): boolean =>
  isNode(b) && (Array.isArray(b["@graph"]) ? b["@graph"].length > 0 && b["@graph"].every((n) => isNode(n) && !!n["@type"]) : !!b["@type"]);

/** The structured data an entry holds, or null when it has none or it isn't valid: the page then keeps its own. */
export function overrideSchema(entry: SeoOverride): Node | Node[] | null {
  if (!entry.jsonLd) return null;
  try {
    const v: unknown = JSON.parse(entry.jsonLd);
    const blocks = Array.isArray(v) ? v : [v];
    return blocks.length && blocks.every(validBlock) && !hasRating(v) ? (v as Node | Node[]) : null;
  } catch {
    return null;
  }
}

/** The pages (as pageKey) whose structured data comes from the file, so the site's own blocks stay off them. */
export const pagesWithSchema = (from: SeoOverrides = overrides): string[] =>
  Object.entries(from.pages).flatMap(([path, entry]) => (overrideSchema(entry) ? [pageKey(path)] : []));

/**
 * The same photo under any of its addresses: Sanity's file (cdn.sanity.io, /sanity-cdn/ or through /_next/image),
 * and this site's own photos with or without their size and format (wdp-<name>-<width>.webp / .jpg).
 */
export function pictureKey(src: string): string {
  let s = src.trim();
  if (/^(https?:\/\/[^/]+)?\/_next\/image\?/.test(s)) s = new URLSearchParams(s.split("?")[1]).get("url") ?? s;
  const sanity = /^https?:\/\/cdn\.sanity\.io\//.test(s) || s.startsWith("/sanity-cdn/");
  const path = s.replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "").replace(/^\/sanity-cdn\//, "/");
  if (sanity) return `sanity:${path}`;
  return path.replace(/\.(jpe?g|png|webp|avif)$/i, "").replace(/(\/wdp-[a-z0-9-]+?)-\d{3,4}$/, "$1");
}

/**
 * Content with the file's alt text on the pictures ({ src, alt }) that have none (empty or missing). A picture's own
 * alt text always stays. By picture, not by page: the text says what the photo shows, wherever it is used.
 */
export function fillMissingAlt<T>(content: T, from: SeoOverrides = overrides): T {
  const texts = new Map(Object.values(from.pages).flatMap((e) => Object.entries(e.alt ?? {}).map(([src, alt]) => [pictureKey(src), alt] as const)));
  if (!texts.size) return content;
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (!isNode(v)) return v;
    const out: Node = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    if (typeof out.src === "string" && (out.alt == null || (typeof out.alt === "string" && !out.alt.trim()))) {
      const alt = texts.get(pictureKey(out.src));
      if (alt) out.alt = alt;
    }
    return out;
  };
  return walk(content) as T;
}
