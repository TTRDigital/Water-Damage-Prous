import type { PtBlock, PtSpan } from "./types.ts";
import { SAFER_WORDS } from "./data/safer-words.ts";

/*
 * Puts the clearer flood safety wording in place as a page is built (the list is in lib/data/safer-words.ts).
 * Sanity's text wins over the built-in text, so correcting lib/data alone would change nothing on the live site.
 */

/** Same length as the text, so a place found in it is the same place in the text: curly or straight quotes, any dash and any space match. */
const flat = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s/g, " ");

const EDITS = SAFER_WORDS.map(([old, now]) => ({ old: flat(old), now }));

/** Plain text (an FAQ answer, a step, structured data): a new paragraph becomes a space. */
function editText(text: string): string {
  let out = text;
  for (const { old, now } of EDITS) {
    const plain = now.replace(/\n\n/g, " ");
    for (let at = flat(out).indexOf(old); at >= 0; at = flat(out).indexOf(old, at + plain.length)) out = out.slice(0, at) + plain + out.slice(at + old.length);
  }
  return out;
}

/** The spans between two places in a paragraph, counted over all its text. */
function cut(spans: PtSpan[], from: number, to: number): PtSpan[] {
  let start = 0;
  return spans.flatMap((s) => {
    const text = s.text.slice(Math.max(0, from - start), Math.max(0, to - start));
    start += s.text.length;
    return text ? [{ ...s, text }] : [];
  });
}

const textOf = (spans: PtSpan[]) => spans.map((s) => s.text).join("");
const marksOf = (s: PtSpan) => (s.marks ?? []).join(" ");

/** `now` in the place of `old`: a link or bold words in the old text stay so where the same words are in the new text. */
function reword(old: PtSpan[], now: string): PtSpan[] {
  const base: PtSpan = { ...old[0], marks: old.every((s) => marksOf(s) === marksOf(old[0])) ? old[0].marks : [] };
  const out: PtSpan[] = [];
  let done = 0;
  for (const s of old) {
    const at = marksOf(s) === marksOf(base) ? -1 : now.indexOf(s.text, done);
    if (at < 0) continue;
    out.push({ ...base, text: now.slice(done, at) }, s);
    done = at + s.text.length;
  }
  return [...out, { ...base, text: now.slice(done) }].filter((s) => s.text);
}

/** Neighbours with the same marks as one span, as they were before a swap cut them. */
const joined = (spans: PtSpan[]) =>
  spans.reduce<PtSpan[]>((out, s) => {
    const last = out.at(-1);
    return last && marksOf(last) === marksOf(s) ? [...out.slice(0, -1), { ...last, text: last.text + s.text }] : [...out, s];
  }, []);

/** A paragraph with its text swapped; a blank line in the new text starts a new paragraph. */
function editBlock(block: PtBlock): PtBlock[] {
  let spans = (block.children ?? []).map((s) => ({ ...s, text: s.text ?? "" }));
  let changed = false;
  for (const { old, now } of EDITS) {
    for (let at = flat(textOf(spans)).indexOf(old); at >= 0; at = flat(textOf(spans)).indexOf(old, at + now.length)) {
      spans = [...cut(spans, 0, at), ...reword(cut(spans, at, at + old.length), now), ...cut(spans, at + old.length, Infinity)];
      changed = true;
    }
  }
  if (!changed) return [block];
  const out: PtBlock[] = [];
  const text = textOf(spans);
  for (let from = 0; from <= text.length; ) {
    const end = text.indexOf("\n\n", from);
    const to = end < 0 ? text.length : end;
    const n = out.length;
    out.push({ ...block, _key: n ? `${block._key}-${n}` : block._key, children: joined(cut(spans, from, to)).map((s, i) => ({ ...s, _key: `${block._key}-${n}-${i}` })) });
    from = to + 2;
  }
  return out;
}

const isBlock = (v: unknown): v is PtBlock => !!v && typeof v === "object" && (v as PtBlock)._type === "block";
const titled = (v: unknown, title: string) => !!v && typeof v === "object" && (v as { title?: unknown }).title === title;

/** On the emergency page the step about electricity comes before the valve, since the way to the valve may be wet. */
function lookFirst(items: unknown[]): unknown[] {
  const water = items.findIndex((x, i) => titled(x, "Stop the water") && titled(items[i + 1], "Cut the power"));
  return water < 0 ? items : items.toSpliced(water, 2, { ...(items[water + 1] as object), title: "Look before you step in" }, items[water]);
}

/** Structured data typed into Sanity is JSON in a string: its texts are swapped one by one, so it stays valid. */
function editJson(json: string): string {
  try {
    const data: unknown = JSON.parse(json);
    const now = JSON.stringify(withSaferWords(data));
    return now === JSON.stringify(data) ? json : now;
  } catch {
    return json;
  }
}

/** `value` with every text on the list swapped. The SEO fields, addresses and anything that isn't on the list stay as they are. */
export function withSaferWords<T>(value: T): T {
  if (typeof value === "string") return editText(value) as T;
  if (Array.isArray(value)) return lookFirst(value.flatMap((x) => (isBlock(x) ? editBlock(x) : [withSaferWords(x)]))) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, x]) => [k, k === "seo" ? x : k === "structuredData" && typeof x === "string" ? editJson(x) : withSaferWords(x)]),
  ) as T;
}
