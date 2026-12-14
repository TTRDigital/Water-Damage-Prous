import type { AdditionSection, Img, Page, PtBlock, Section } from "@/lib/types";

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
  if (!doc) return false;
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
      if (from && to && words?.includes(from)) words = words.replace(from, literal(to));
      if (lead) words = words ? `${literal(lead)} ${words}` : literal(lead);
    }
    return { ...s, ...(h1 ? { heading: literal(h1) } : {}), [key]: words } as Section;
  });
  const extra: Section[] = additionSections(add.sections);
  if (!extra.length) return { ...page, sections };
  const at = closingStart(sections);
  return { ...page, sections: [...sections.slice(0, at), ...extra, ...sections.slice(at)] };
}
