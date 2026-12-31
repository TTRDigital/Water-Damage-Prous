/**
 * Photo and word swaps (TTR-6226 for Water Damage Pro; the same reader as Alpha's TTR-6111, Capital's and Diamond's TTR-6194): the client replaces a photo, or changes body
 * words, on a built-in page from the editing bar in TTR OS. One photoSwaps document per page (sanity/schemaTypes/documents.ts) keeps:
 *   swaps:     { from: the built-in photo's address (/images/...), image: the photo shown instead }
 *   textSwaps: { from: a run of body words exactly as the built-in copy has it, text: the words shown instead }
 * Only what the page shows changes. Headings, titles, labels, buttons, links, prices, quotes, questions and answers, and every SEO field (and so the JSON-LD,
 * which reads only seo and faqs) keep the built-in copy: those parts are never walked. A swap whose photo or words aren't on the page any more changes
 * nothing. Each swapped photo carries its place in the document (data-ttr-field) so the editing bar's next replace lands on that entry and nowhere else.
 * TTR OS seeds each page's document with the photos and words it shows today (content/photo-swaps-plan.json, scripts/photo-swaps-plan.ts).
 * Pure (no fetch, no server-only, no env) so the tests run the exact code the pages use.
 */
import type { Img } from "./types";

export type PhotoSwap = { key: string; from: string; image: Img };
export type TextSwap = { key: string; from: string; text: string };
export type Swaps = { photos: PhotoSwap[]; words: TextSwap[] };
export const NO_SWAPS: Swaps = { photos: [], words: [] };

type Loose = Record<string, unknown>;
const isObj = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
export const TEXT_MAX = 4000;
/** A run is swappable when it has at least this many words: shorter ones ("and", "Call") are too easily the same words somewhere else. */
const MIN_WORDS = 3;
export const swappableText = (t: unknown): t is string =>
  typeof t === "string" && t.length <= TEXT_MAX && !/@/.test(t) && t.trim().split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length >= MIN_WORDS;
const cleanText = (t: unknown): string | null => {
  if (typeof t !== "string") return null;
  const s = t.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  return s && s.length <= TEXT_MAX ? s : null;
};

/** Pure: the photoSwaps document as the page reads it (Sanity's raw document; toImg turns a Sanity image into an Img; anything unusable is left out). */
export function swapsFromCms(raw: unknown, toImg: (v: Loose) => Img | null): Swaps {
  if (!isObj(raw)) return NO_SWAPS;
  const photos: PhotoSwap[] = [], words: TextSwap[] = [];
  for (const s of Array.isArray(raw.swaps) ? raw.swaps : []) {
    if (!isObj(s) || typeof s.from !== "string" || !s.from || typeof s._key !== "string" || !isObj(s.image)) continue;
    const image = toImg(s.image);
    if (image?.src) photos.push({ key: s._key, from: s.from, image });
  }
  for (const s of Array.isArray(raw.textSwaps) ? raw.textSwaps : []) {
    if (!isObj(s) || typeof s._key !== "string" || !swappableText(s.from)) continue;
    const text = cleanText(s.text);
    if (text) words.push({ key: s._key, from: s.from, text });
  }
  return { photos, words };
}

const isImg = (v: unknown): v is Img => isObj(v) && typeof v.src === "string" && typeof v.width === "number" && typeof v.height === "number";
/** Keys never walked, for photos or words: SEO (and so the JSON-LD and the share image), questions and answers (FAQPage schema), reviews. */
const NEVER = new Set(["seo", "faqs", "faq", "testimonials", "reviewsList"]);
/** Sections never walked: questions and answers (FAQPage schema) and reviews. */
const NEVER_TYPES = new Set(["faq", "reviews"]);
const neverType = (v: Loose) => typeof v._type === "string" && NEVER_TYPES.has(v._type);

/** Pure: every photo whose address a swap names shows the swap's photo instead (its own size; the built-in alt text unless the swap has its own). */
export function applyPhotoSwaps<T>(value: T, photos: PhotoSwap[]): T {
  if (!photos.length) return value;
  const by = new Map(photos.map((p) => [p.from, p]));
  const walk = (v: unknown, key: string | null): unknown => {
    if (key && NEVER.has(key)) return v;
    if (Array.isArray(v)) return v.map((x) => walk(x, null));
    if (!isObj(v)) return v;
    if (neverType(v)) return v;
    if (isImg(v)) {
      const s = by.get(v.src);
      // the old site's own <picture> markup (srcset, WebP copies) belongs to the built-in file: a swapped photo drops it and goes through next/image
      return s ? { ...v, src: s.image.src, width: s.image.width, height: s.image.height, alt: s.image.alt || v.alt, picture: undefined, ttrField: `swaps[_key=="${s.key}"].image` } : v;
    }
    const out: Loose = {};
    for (const [k, x] of Object.entries(v)) out[k] = walk(x, k);
    return out;
  };
  return walk(value, null) as T;
}

/** Keys whose words are never swapped: headings, titles, labels, buttons, links, prices and offer lines, badges, names. */
const KEEP = new Set([...NEVER, "heading", "headingSuffix", "headingAccent", "sub", "title", "label", "href", "button", "buttons", "buttonLabel", "buttonHref",
  "link", "links", "name", "role", "badge", "eyebrow", "amount", "price", "regular", "value", "quote", "callLabel", "bookingTitle", "icon", "style", "slug", "path"]);
/** Keys that hold body words: a paragraph (text) or a list (items, whatItIs, rightForYou). A rich block's h2 is a heading and stays. */
const BODY = new Set(["text", "items", "whatItIs", "rightForYou", "intro", "paragraphs", "body"]);

/** Pure: body words that hold a swap's run exactly show the swap's words. */
export function applyTextSwaps<T>(value: T, words: TextSwap[]): T {
  if (!words.length) return value;
  const swap = (p: string) => { let out = p; for (const w of words) if (out.includes(w.from)) out = out.split(w.from).join(w.text); return out; };
  const walk = (v: unknown, key: string | null): unknown => {
    if (key && KEEP.has(key)) return v;
    if (typeof v === "string") return key && BODY.has(key) ? swap(v) : v;
    if (Array.isArray(v)) return key && BODY.has(key) && v.every((x) => typeof x === "string") ? (v as string[]).map(swap) : v.map((x) => walk(x, null));
    if (!isObj(v)) return v;
    if (neverType(v)) return v;
    if (typeof v.style === "string" && /^h\d$/.test(v.style)) return v;   // a heading block inside rich text
    const out: Loose = {};
    for (const [k, x] of Object.entries(v)) out[k] = walk(x, k);
    return out;
  };
  return walk(value, null) as T;
}

/** Pure: both, in one go (photos first). */
export const applySwaps = <T>(value: T, s: Swaps): T => applyTextSwaps(applyPhotoSwaps(value, s.photos), s.words);

/** Pure: the built-in photos a page's content shows, for TTR OS's seed (content/photo-swaps-plan.json): each distinct /images/ file, in order. */
export function photosOn(...values: unknown[]): string[] {
  const seen = new Set<string>();
  const walk = (v: unknown, key: string | null): void => {
    if (key && NEVER.has(key)) return;
    if (Array.isArray(v)) { v.forEach((x) => walk(x, null)); return; }
    if (!isObj(v)) return;
    if (neverType(v)) return;
    if (isImg(v)) { if (v.src.startsWith("/images/")) seen.add(v.src); return; }
    for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  for (const v of values) walk(v, null);
  return [...seen];
}

/** The attribute a swapped photo carries for the editing bar (spread onto <Image>); nothing on a photo that isn't swapped. */
export const ttrAttr = (img: object | null | undefined): Record<string, string> => {
  const f = (img as { ttrField?: unknown } | null | undefined)?.ttrField;
  return typeof f === "string" && f ? { "data-ttr-field": f } : {};
};
