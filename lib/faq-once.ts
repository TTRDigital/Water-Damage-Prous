import type { PtBlock } from "@/lib/types";

/*
 * TTR OS content pages show their FAQ as an accordion. When the page's text also holds the same answers a second
 * time, as plain paragraphs, the accordion stays and the plain copy is left out (TTR-3973).
 *
 * Only an exact second copy goes: neighbouring blocks made of nothing but the accordion's own answers (with or
 * without their questions), from two questions or more. One answer that a paragraph happens to repeat stays, and
 * so does a block with a single word of its own. Every text left out is still in the accordion and in the page's
 * FAQ data for search engines, which is made from the accordion.
 */

type Part = { blocks: PtBlock[] };
type Faq = { before: PtBlock[]; items: { q: string; a: PtBlock[] }[]; after: PtBlock[] };

const words = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
const text = (b: PtBlock) => words((b.children ?? []).map((c) => c.text ?? "").join(""));

/** The questions whose answers make up the whole text; null when anything else is in it. A question alone gives none. */
function madeOf(t: string, units: { text: string; item: number; answer: boolean }[]): number[] | null {
  const found: number[] = [];
  let rest = t;
  while (rest) {
    const u = units.find((x) => rest === x.text || rest.startsWith(`${x.text} `));
    if (!u) return null;
    if (u.answer) found.push(u.item);
    rest = rest.slice(u.text.length).trimStart();
  }
  return found;
}

export function withoutRepeatedFaq<P extends Part, F extends Faq, T extends { intro: PtBlock[]; parts: P[]; faq: F | null }>(page: T): T {
  const { faq } = page;
  if (!faq) return page;

  const units = faq.items
    .flatMap((it, item) => [
      { text: words(it.q), item, answer: false },
      ...it.a.map((b) => ({ text: text(b), item, answer: true })),
    ])
    .filter((u) => u.text)
    // The longest first, so an answer that begins with another one is not cut short.
    .sort((a, b) => b.text.length - a.text.length);

  const trim = (blocks: PtBlock[]) => {
    const out: PtBlock[] = [];
    let run: PtBlock[] = [];
    let items = new Set<number>();
    const close = () => {
      if (items.size < 2) out.push(...run);
      run = [];
      items = new Set();
    };
    for (const b of blocks) {
      const found = madeOf(text(b), units);
      if (found) {
        run.push(b);
        found.forEach((i) => items.add(i));
      } else {
        close();
        out.push(b);
      }
    }
    close();
    return out;
  };

  return {
    ...page,
    intro: trim(page.intro),
    // A heading that only stood over the second copy goes with it.
    parts: page.parts.map((p) => ({ p, blocks: trim(p.blocks) })).filter(({ p, blocks }) => blocks.length || !p.blocks.length).map(({ p, blocks }) => ({ ...p, blocks })),
    faq: { ...faq, before: trim(faq.before), after: trim(faq.after) },
  };
}
