import type { PtBlock } from "./types.ts";
import { CLAIM_LABELS, CLAIM_SENTENCES } from "./data/claim-words.ts";

/*
 * Puts the insurance wording of lib/data/claim-words.ts (the list and the reasons) in place as Sanity's text is read.
 * Sanity's text wins over the built-in text, so correcting lib/data alone would change nothing on the live site.
 */

/** Same length as the text, so a place found in it is the same place in the text: curly or straight quotes, any dash and any space match. */
const flat = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s/g, " ");

const LABELS = new Map(CLAIM_LABELS.map(([old, now]) => [flat(old), now]));
const SENTENCES = CLAIM_SENTENCES.map(([old, now]) => ({ old: flat(old), now }));

type Swap = { from: number; to: number; now: string };

/** The swaps for a text, last one first, so that making one doesn't move the next. */
function swapsIn(text: string): Swap[] {
  const label = LABELS.get(flat(text).trim());
  if (label) return [{ from: 0, to: text.length, now: label }];
  const all = flat(text);
  const found: Swap[] = [];
  for (const { old, now } of SENTENCES) for (let at = all.indexOf(old); at >= 0; at = all.indexOf(old, at + old.length)) found.push({ from: at, to: at + old.length, now });
  return found.sort((a, b) => b.from - a.from);
}

const editText = (text: string) => swapsIn(text).reduce((out, { from, to, now }) => out.slice(0, from) + now + out.slice(to), text);

/** A paragraph is a row of spans (plain, bold, link). The new words take the place and the marks of the span where the earlier ones begin. */
function editBlock(block: PtBlock): PtBlock {
  const children = (block.children ?? []).map((s) => ({ ...s, text: s.text ?? "" }));
  const swaps = swapsIn(children.map((s) => s.text).join(""));
  if (!swaps.length) return block;
  for (const { from, to, now } of swaps) {
    let start = 0;
    for (const span of children) {
      const { length } = span.text;
      const [a, b] = [Math.max(0, from - start), Math.min(length, to - start)];
      if (a < b) span.text = span.text.slice(0, a) + (start + a === from ? now : "") + span.text.slice(b);
      start += length;
    }
  }
  return { ...block, children: children.filter((s) => s.text || s._type !== "span") };
}

const isBlock = (v: object): v is PtBlock => (v as PtBlock)._type === "block";

/** Structured data typed into Sanity is JSON in a string: its texts are swapped one by one, so it stays valid. */
function editJson(json: string): string {
  try {
    const data: unknown = JSON.parse(json);
    const now = JSON.stringify(withClaimWords(data));
    return now === JSON.stringify(data) ? json : now;
  } catch {
    return json;
  }
}

/** `value` with every text on the list swapped. The SEO fields and anything that isn't on the list stay as they are. */
export function withClaimWords<T>(value: T): T {
  if (typeof value === "string") return editText(value) as T;
  if (Array.isArray(value)) return value.map(withClaimWords) as T;
  if (!value || typeof value !== "object") return value;
  if (isBlock(value)) return editBlock(value) as T;
  return Object.fromEntries(
    Object.entries(value).map(([k, x]) => [k, k === "seo" ? x : k === "structuredData" && typeof x === "string" ? editJson(x) : withClaimWords(x)]),
  ) as T;
}
