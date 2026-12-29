import type { AdditionSection, Img, Page, PtBlock, PtSpan, Section } from "@/lib/types";

/*
 * A TTR OS page addition (TTR-4331; the same contract as Alpha, Ideal, Beverly and Diamond): an approved change to
 * one of the site's own pages, keyed by its address. The page keeps its own copy; the addition can replace its H1
 * and the opening words under the banner (or change one sentence in them, or put a new sentence in front), and adds
 * sections before the page's closing questions and inquiry form. It is read only when published (a signed TTR OS
 * preview shows the draft), so nothing on the live page changes until it is approved.
 * Shown inside the site's own templates (components/pages/SectionPage.tsx, components/sections/Sections.tsx).
 */

export type AdditionCard = { _key?: string; title?: string | null; text?: string | null; href?: string | null };
export type AdditionSectionDoc = {
  _key?: string;
  heading?: string | null;
  body?: PtBlock[] | null;
  bullets?: (string | null)[] | null;
  image?: Img | null;
  cards?: AdditionCard[] | null;
};
export type PageAdditionDoc = {
  _id: string;
  path?: string | null;
  h1?: string | null;
  /** Replaces the opening words under the banner (whole text). */
  intro?: PtBlock[] | null;
  /** In the opening words, the exact text `from` becomes `to`. Not found: nothing changes (a stale draft never garbles the page). */
  firstSentence?: { from?: string | null; to?: string | null } | null;
  /** A new sentence shown in front of the opening words, which stay. */
  leadSentence?: string | null;
  sections?: AdditionSectionDoc[] | null;
};

const plain = (blocks?: PtBlock[] | null) =>
  (blocks ?? [])
    .filter((b) => b && b._type === "block")
    .map((b) => (b.children ?? []).map((c) => c.text ?? "").join(""))
    .map((t) => t.trim())
    .filter(Boolean);
const hasText = (blocks?: PtBlock[] | null) => plain(blocks).length > 0;
/** The site's short text format reads *word* as an accent and [text](url) as a link: an addition's words are shown as typed. */
const literal = (s: string) => s.replace(/\*/g, "").replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1 ($2)");

/**
 * The Sanity query for a page's addition (lib/content.ts). Ben's guard (TTR-6091): a new H1 or first sentence is visible words, so only a published
 * addition (Kia's OK and the client's yes) reaches the live page. Visitors read the "published" perspective (lib/sanity/fetch.ts); drafts are left out
 * here on top of that. In a signed TTR OS preview the "drafts" perspective lays the draft over the published id, so the preview still shows it.
 */
export const ADDITION_QUERY = `*[_type == "pageAddition" && !(_id in path("drafts.**")) && path in $paths] | order(_updatedAt desc)[0]{ _id, path, h1, intro, firstSentence{ from, to }, leadSentence, sections[]{ _key, heading, body, bullets, "image": image$IMG, cards[]{ _key, title, text, href } } }`;

/** The addresses an addition for a page may carry: "/bethesda/" and "/bethesda" (the home page is "/"). */
export function additionPaths(path: string): string[] {
  const p = `/${String(path ?? "").split(/[?#]/)[0].replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");
  return p === "/" ? ["/"] : [p, p.slice(0, -1)];
}

/**
 * How the opening words are compared (TTR-6090, as on Valencia #34 and Alpha #49). TTR OS reads the sentence off the live page, so it arrives as
 * the visitor reads it; the banner's own words are the site's short format, where *word* is an accent and [text](url) a link. Both sides are compared
 * with links read as their words, the asterisks left out, entities decoded, any run of spaces as one and curly quotes straight. Letters, words and
 * punctuation must still match exactly.
 */
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201D", ldquo: "\u201C", ndash: "\u2013", mdash: "\u2014", hellip: "\u2026" };
function decodeEntity(e: string): string | null {
  if (e[1] === "#") {
    const n = /^&#x/i.test(e) ? parseInt(e.slice(3, -1), 16) : parseInt(e.slice(2, -1), 10);
    return Number.isFinite(n) && n > 0 ? String.fromCodePoint(n) : null;
  }
  return ENTITIES[e.slice(1, -1)] ?? null;
}
const QUOTES: Record<string, string> = { "\u2018": "'", "\u2019": "'", "\u201A": "'", "\u2032": "'", "\u201C": '"', "\u201D": '"', "\u201E": '"', "\u2033": '"' };
const looseChar = (ch: string) => (/\s/.test(ch) || ch === "\u00a0" ? " " : (QUOTES[ch] ?? ch));
function looseMap(text: string, marked: boolean): { s: string; start: number[]; end: number[] } {
  let s = "";
  const start: number[] = [],
    end: number[] = [];
  const re = marked ? /\]\([^)\s]*\)|\*{1,3}|\[|&#?[a-zA-Z0-9]+;|[\s\S]/gu : /&#?[a-zA-Z0-9]+;|[\s\S]/gu;
  for (const m of text.matchAll(re)) {
    const raw = m[0];
    if (marked && (/^\]\(/.test(raw) || /^\*+$/.test(raw) || raw === "[")) {
      if (end.length) end[end.length - 1] = m.index! + raw.length;
      continue;
    }
    const c = looseChar(raw.length > 1 && raw.startsWith("&") ? (decodeEntity(raw) ?? raw) : raw);
    if (c === " " && s.endsWith(" ")) {
      end[end.length - 1] = m.index! + raw.length;
      continue;
    }
    s += c;
    start.push(m.index!);
    end.push(m.index! + raw.length);
  }
  return { s, start, end };
}
/** Pure: where `from` (as read off the page) is in `text` (the banner's short-format words), as offsets in `text`. Null when it isn't there. */
export function findLoose(text: string, from: string): { at: number; end: number } | null {
  const want = looseMap(from, false).s.trim();
  if (!want || !text) return null;
  const m = looseMap(text, true);
  const i = m.s.indexOf(want);
  if (i < 0) return null;
  return { at: m.start[i], end: m.end[i + want.length - 1] };
}

export function additionSections(docs?: AdditionSectionDoc[] | null): AdditionSection[] {
  return (docs ?? []).flatMap((d, i) => {
    const heading = d?.heading?.trim();
    const body = (d?.body ?? []).filter((b) => b && b._type === "block");
    const bullets = (d?.bullets ?? []).map((x) => (x ?? "").trim()).filter(Boolean);
    const cards = (d?.cards ?? []).flatMap((c) => (c?.title?.trim() ? [{ title: c.title.trim(), text: c.text?.trim() || undefined, href: c.href?.trim() || undefined }] : []));
    if (!heading || (!hasText(body) && !bullets.length && !cards.length)) return [];
    const image = d?.image?.src ? d.image : undefined;
    return [{ _type: "addition" as const, _key: `add-${d?._key || i}`, heading, body, bullets, image, cards }];
  });
}

/** True when the addition has anything to show. An addition with nothing in it changes nothing. */
export function hasAddition(doc: PageAdditionDoc | null | undefined): doc is PageAdditionDoc {
  // A draft document never reaches the page by itself (Ben's guard, TTR-6091): only the published one, or the preview's overlay on its published id.
  if (!doc || String(doc._id ?? "").startsWith("drafts.")) return false;
  const from = doc.firstSentence?.from?.trim();
  const to = doc.firstSentence?.to?.trim();
  return Boolean(doc.h1?.trim() || hasText(doc.intro) || doc.leadSentence?.trim() || (from && to) || additionSections(doc.sections).length);
}

/** Where added sections go: before the page's closing run of questions and the inquiry form (else at the end). */
function closingStart(sections: Section[]): number {
  let at = sections.length;
  while (at > 0 && ["faq", "help", "cities"].includes(sections[at - 1]._type)) at--;
  return at;
}

/** The page with the addition applied. Its own sections are never edited in place. */
export function applyAddition(page: Page, add: PageAdditionDoc): Page {
  const h1 = add.h1?.trim();
  const intro = plain(add.intro).join(" ");
  const from = add.firstSentence?.from?.trim();
  const to = add.firstSentence?.to?.trim();
  const lead = add.leadSentence?.trim();
  let opened = false;
  const sections: Section[] = page.sections.map((s) => {
    if (opened || (s._type !== "pageHero" && s._type !== "homeHero")) return s;
    opened = true;
    // The banner: its H1 (heading) and the opening words under it (pageHero "sub", homeHero "lead").
    const key = s._type === "pageHero" ? "sub" : "lead";
    let words: string = (s as Record<string, unknown>)[key] as string;
    if (intro) words = literal(intro);
    else {
      const hit = from && to && words ? findLoose(words, from) : null;
      if (hit) words = words.slice(0, hit.at) + literal(to!) + words.slice(hit.end);
      if (lead) words = words ? `${literal(lead)} ${words}` : literal(lead);
    }
    return { ...s, ...(h1 ? { heading: literal(h1) } : {}), [key]: words } as Section;
  });
  const extra: Section[] = additionSections(add.sections);
  if (!extra.length) return { ...page, sections };
  const at = closingStart(sections);
  return { ...page, sections: [...sections.slice(0, at), ...extra, ...sections.slice(at)] };
}

/* ---------- blog posts and text pages (TTR-6092) ---------- */

/**
 * Pure: the words from `at` to `end` (offsets in the paragraph's joined text) become `to`. Inside one span: changed in place, keeping
 * its marks. Across spans: the text before and after keeps its marks and the new words go between them as plain text.
 */
export function spliceSpans(kids: PtSpan[], at: number, end: number, to: string): PtSpan[] {
  const starts: number[] = [];
  kids.reduce((n, c) => (starts.push(n), n + (c.text ?? "").length), 0);
  const si = starts.findIndex((st, k) => at >= st && at < st + (kids[k].text ?? "").length);
  const ei = starts.findIndex((st, k) => end > st && end <= st + (kids[k].text ?? "").length);
  if (si < 0 || ei < 0) return kids;
  const t = (k: number) => kids[k].text ?? "";
  if (si === ei) return kids.map((c, k) => (k === si ? { ...c, text: t(k).slice(0, at - starts[k]) + to + t(k).slice(end - starts[k]) } : c));
  const before = t(si).slice(0, at - starts[si]), after = t(ei).slice(end - starts[ei]);
  const out: PtSpan[] = [...kids.slice(0, si)];
  if (before) out.push({ ...kids[si], text: before });
  out.push({ _type: "span", _key: `${kids[si]._key || "s"}-add`, text: to, marks: [] });
  if (after) out.push({ ...kids[ei], text: after });
  return [...out, ...kids.slice(ei + 1)];
}

const blockText = (b: PtBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");
const isOpening = (b: PtBlock) => b && b._type === "block" && b.style === "normal" && !b.listItem && blockText(b).trim() !== "";
const textBlock = (key: string, text: string, o: { style?: PtBlock["style"]; listItem?: "bullet" } = {}): PtBlock => ({
  _type: "block", _key: key, style: o.style ?? "normal", ...(o.listItem ? { listItem: o.listItem, level: 1 } : {}), markDefs: [],
  children: [{ _type: "span", _key: `${key}s`, text, marks: [] }],
});
/** A closing call to action: the post's last h2 with a few short lines after it that ask the reader to call. Added sections go before it. */
const CLOSING_CALL = /\b(call|contact|schedule|book|free (estimate|inspection)|get help|reach us)\b/i;

/**
 * A blog post or text page with its addition (the same contract as the section pages): the H1 is its title, the opening words its first
 * paragraph (one sentence changed, matched as the visitor reads it, or a new sentence in front), new opening words replace the text before
 * the first h2, and the added sections join the text before a closing call to action (else at the end). Its own copy is never edited in place.
 */
export function applyAdditionToBody<T extends { title: string; body: PtBlock[] }>(page: T, add: PageAdditionDoc | null | undefined): T {
  if (!hasAddition(add)) return page;
  const h1 = add.h1?.trim();
  let body = [...(page.body ?? [])];
  const intro = (add.intro ?? []).filter((b) => b && b._type === "block");
  if (hasText(intro)) {
    const firstH2 = body.findIndex((b) => b?.style === "h2");
    body = [...intro, ...(firstH2 < 0 ? [] : body.slice(firstH2))];
  } else {
    const at = body.findIndex(isOpening);
    if (at >= 0) {
      const from = add.firstSentence?.from?.trim(), to = add.firstSentence?.to?.trim(), lead = add.leadSentence?.trim();
      let b = body[at];
      const hit = from && to ? findLoose(blockText(b), from) : null;
      if (hit) b = { ...b, children: spliceSpans(b.children, hit.at, hit.end, literal(to!)) };
      if (lead) b = { ...b, children: [{ _type: "span", _key: "add-lead", text: `${literal(lead)} `, marks: [] }, ...b.children] };
      body[at] = b;
    }
  }
  const extra = additionSections(add.sections).flatMap((s, i): PtBlock[] => [
    textBlock(`add${i}h`, s.heading, { style: "h2" }),
    ...s.body,
    ...s.bullets.map((x, j) => textBlock(`add${i}b${j}`, x, { listItem: "bullet" })),
    ...s.cards.flatMap((c, j) => [textBlock(`add${i}c${j}`, c.title, { style: "h3" }), ...(c.text ? [textBlock(`add${i}c${j}t`, c.text)] : [])]),
  ]);
  if (extra.length) {
    const lastH2 = body.map((b) => b?.style ?? "").lastIndexOf("h2");
    const tail = lastH2 >= 0 ? body.slice(lastH2 + 1) : [];
    const closing = lastH2 > 0 && tail.length <= 3 && !tail.some((b) => b?.listItem) && CLOSING_CALL.test(tail.map(blockText).join(" "));
    const at = closing ? lastH2 : body.length;
    body = [...body.slice(0, at), ...extra, ...body.slice(at)];
  }
  return { ...page, title: h1 ? literal(h1) : page.title, body };
}
