import { preload } from "react-dom";
import { LaterPicture } from "./LaterPicture";
import { withoutRepeatedFaq } from "@/lib/faq-once";
import type { Category, ContentPage, InsuranceSection, Page, Post, PtBlock, ReviewsSection, Section, ServicesSection, AreaMapSection, FaqSection, HelpSection, SiteSettings } from "@/lib/types";

/*
 * Shared by the content page design (wdp-v2, TTR-3659): how a TTR OS page's text is cut into
 * sections, how its FAQ is found, which of the site's own job photos it shows, and the site's
 * own blocks it reuses (reviews, insurance steps, service areas, services, the lead form).
 * Everything shown comes from the site's pages or settings; nothing is made up.
 */

/** The mark TTR OS's design check looks for: only pages this template renders carry it. */
export const TTR_DESIGN = "wdp-v2";

export function postAsPage(post: Post): ContentPage {
  return { slug: post.slug, title: post.title, body: post.body, ...(post.image ? { image: post.image } : {}), seo: post.seo };
}

export const text = (b: PtBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");
export const isH2 = (b: PtBlock) => b.style === "h2" && !b.listItem;
const isH3 = (b: PtBlock) => b.style === "h3" && !b.listItem;

export type Part = { id: string; title: string; blocks: PtBlock[] };
export type Faq = { title: string; before: PtBlock[]; items: { q: string; a: PtBlock[] }[]; after: PtBlock[] };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "section";

/**
 * The text cut before each h2: the opening (before the first h2) and one part per h2. The opening's
 * first paragraph is the short answer at the top of the page; the rest of the opening stays as text.
 * A second copy of the FAQ in the text is left out: the FAQ shows once, as the accordion.
 */
export function splitBody(body: PtBlock[]) {
  const opening: PtBlock[] = [];
  const parts: Part[] = [];
  const used = new Set<string>();
  for (const b of body) {
    if (isH2(b)) {
      let id = slugify(text(b));
      while (used.has(id)) id += "-2";
      used.add(id);
      parts.push({ id, title: text(b), blocks: [] });
    } else if (parts.length) parts[parts.length - 1].blocks.push(b);
    else opening.push(b);
  }
  const firstPara = opening.findIndex((b) => !b.style || b.style === "normal");
  const answer = firstPara >= 0 && !opening[firstPara].listItem ? opening[firstPara] : null;
  const intro = answer ? opening.filter((_, i) => i !== firstPara) : opening;
  const faqAt = parts.findIndex((p) => faqOf(p));
  const faq = faqAt >= 0 ? faqOf(parts[faqAt]) : null;
  return withoutRepeatedFaq({ answer, intro, parts: parts.filter((_, i) => i !== faqAt), faq });
}

const isNote = (b: PtBlock) => b.style === "blockquote" || b.style === "small";

/**
 * An FAQ part: an h2 that says "frequently asked questions", "FAQ" or "questions and answers", with
 * either h3 questions or paragraphs that open with a question ("Does it matter …? Yes. …").
 * Every block is kept: text before the first question, the answers (links and lists too), notes after.
 */
function faqOf(part: Part): Faq | null {
  if (!/frequently asked questions|\bfaqs?\b|questions and answers|quick questions/i.test(part.title)) return null;
  const rest = part.blocks;
  const first = rest.findIndex(isH3);
  if (first >= 0) {
    const items: Faq["items"] = [];
    let i = first;
    for (; i < rest.length; i++) {
      const b = rest[i];
      if (isH3(b)) items.push({ q: text(b), a: [] });
      else if (isNote(b)) break;
      else items[items.length - 1].a.push(b);
    }
    return { title: part.title, before: rest.slice(0, first), items, after: rest.slice(i) };
  }
  // Paragraph form: the question is the paragraph's first sentence when it ends with "?".
  const q = (b: PtBlock) => (!b.listItem && (!b.style || b.style === "normal") ? /^([^?]{8,200}\?)\s+(\S[\s\S]*)$/.exec(text(b)) : null);
  const idx = rest.map((b, i) => (q(b) ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 2) return null;
  const items = idx.map((i) => {
    const m = q(rest[i])!;
    const b = rest[i];
    // Keep the answer's own marks and links: cut the question off the first span(s).
    let drop = m[1].length;
    const children = [];
    for (const c of b.children ?? []) {
      const t = c.text ?? "";
      if (drop >= t.length) {
        drop -= t.length;
        continue;
      }
      children.push({ ...c, text: drop ? t.slice(drop).replace(/^\s+/, "") : t });
      drop = 0;
    }
    return { q: m[1], a: [{ ...b, children }] };
  });
  return { title: part.title, before: rest.slice(0, idx[0]), items, after: rest.slice(idx[idx.length - 1] + 1) };
}

/** Plain-text answers for the FAQPage data (only the questions this page shows). */
export function faqForSchema(faq: Faq | null) {
  return (faq?.items ?? []).map((it) => ({ question: it.q, answer: it.a.map(text).join(" ") })).filter((x) => x.answer);
}

/* ---------- The site's own job photos ---------- */

export type JobPhoto = { key: string; alt: string; w: number; h: number; widths: number[]; caption: string };

/**
 * Photos from the site's media library (public/images/uploads), resized once into /images/v2.
 * The alt text describes what each photo shows (the old library's names and alt text do not always match the photo).
 */
export const PHOTOS: Record<string, JobPhoto> = {
  arrival: { key: "crew-arrival", alt: "Water Damage Pro technician arriving at a home at dusk with drying equipment", w: 1448, h: 966, widths: [480, 640, 800, 1200], caption: "On the way, day or night" },
  extract: { key: "extract-living-room", alt: "Water Damage Pro technician extracting water from a living room floor", w: 1448, h: 1086, widths: [480, 640, 800, 1200], caption: "Extracting standing water" },
  hardwood: { key: "extract-hardwood", alt: "Technician extracting water from a hardwood floor with air movers running", w: 1448, h: 1086, widths: [480, 640, 800, 1200], caption: "Water out, air movers on" },
  claim: { key: "claim-help", alt: "Water Damage Pro specialist going over a claim with a homeowner at the kitchen table", w: 1448, h: 1086, widths: [480, 640, 800, 1200], caption: "Help with the claim" },
  team: { key: "team-storefront", alt: "The Water Damage Pro team in uniform in front of their storefront and truck in Vienna, VA", w: 760, h: 760, widths: [480, 640, 760], caption: "Our team in Vienna, VA" },
  fleet: { key: "equipment-warehouse", alt: "Water Damage Pro warehouse stocked with air movers and dehumidifiers ready to go", w: 1200, h: 900, widths: [480, 640, 800, 1200], caption: "Drying equipment, ready to go" },
  hallway: { key: "hallway-drying", alt: "Hallway floor protected with plastic while air movers dry it", w: 1448, h: 1086, widths: [480, 640, 800, 1200], caption: "Drying, with the floor protected" },
  storm: { key: "storm-van", alt: "Water Damage Pro van at a home where a tree fell on the roof", w: 1448, h: 965, widths: [480, 640, 800, 1200], caption: "On site after a storm" },
  office: { key: "office-drying", alt: "Office corridor with air movers and a dehumidifier drying the carpet", w: 800, h: 600, widths: [480, 640, 800], caption: "Commercial drying" },
  cubicles: { key: "cubicle-drying", alt: "Office cubicles being dried with air movers after a water loss", w: 1448, h: 966, widths: [480, 640, 800, 1200], caption: "Drying an office floor" },
};

/** The photos for a page, by its topic: the hero first, then the ones shown between sections. */
export function photosFor(title: string): { hero: JobPhoto; inline: JobPhoto[] } {
  const t = title.toLowerCase();
  const P = PHOTOS;
  if (/insur|claim|cover/.test(t)) return { hero: P.claim, inline: [P.extract, P.hardwood, P.arrival, P.fleet] };
  if (/storm|tree|wind|roof/.test(t)) return { hero: P.storm, inline: [P.extract, P.hallway, P.arrival, P.fleet] };
  if (/commercial|office|business/.test(t)) return { hero: P.cubicles, inline: [P.office, P.fleet, P.arrival, P.extract] };
  if (/basement|flood/.test(t)) return { hero: P.hardwood, inline: [P.extract, P.hallway, P.arrival, P.fleet] };
  return { hero: P.extract, inline: [P.hardwood, P.hallway, P.arrival, P.fleet] };
}

/** A job photo as <picture>; the hero is preloaded with high priority (it is the page's largest paint). */
export function JobPicture({ photo, sizes, hero = false, preloadHero = true, className }: { photo: JobPhoto; sizes: string; hero?: boolean; preloadHero?: boolean; className?: string }) {
  const srcSet = photo.widths.map((w) => `/images/v2/${photo.key}-${w}.webp ${w}w`).join(", ");
  if (hero && preloadHero) preload(`/images/v2/${photo.key}-640.webp`, { as: "image", fetchPriority: "high", imageSrcSet: srcSet, imageSizes: sizes, type: "image/webp" });
  if (!hero) return <LaterPicture srcSet={srcSet} sizes={sizes} src={`/images/v2/${photo.key}-800.jpg`} alt={photo.alt} width={photo.w} height={photo.h} className={className} />;
  return (
    <picture>
      <source type="image/webp" srcSet={srcSet} sizes={sizes} />
      <img
        className={className}
        src={`/images/v2/${photo.key}-800.jpg`}
        alt={photo.alt}
        width={photo.w}
        height={photo.h}
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? (preloadHero ? "high" : "low") : undefined}
        decoding="async"
      />
    </picture>
  );
}

/* ---------- The site's own blocks ---------- */

function find<T extends Section["_type"]>(pages: Page[], slug: string, type: T) {
  return pages.find((p) => p.slug === slug)?.sections.find((s): s is Extract<Section, { _type: T }> => s._type === type);
}

export type SiteBlocks = {
  reviews?: ReviewsSection;
  insurance?: InsuranceSection;
  areas?: AreaMapSection;
  services?: ServicesSection;
  homeFaq?: FaqSection;
  help?: HelpSection;
  ticks: string[];
  areaLinks: Map<string, string>;
};

/** The home page's reviews, insurance steps, areas, services and FAQ; the service page's form and hero ticks. */
export function siteBlocks(pages: Page[]): SiteBlocks {
  const insurance = find(pages, "", "insurance");
  const areaLinks = new Map<string, string>();
  for (const p of pages) if (p.kind === "location") areaLinks.set(p.name.split(",")[0].trim().toLowerCase(), `/${p.slug}/`);
  if (areaLinks.has("washington")) areaLinks.set("washington dc", areaLinks.get("washington")!);
  areaLinks.set("alexandria", "/water-damage-restoration-alexandria-va/");
  return {
    reviews: find(pages, "", "reviews"),
    // Without the "most homeowners only pay their deductible" line on these pages (as in the earlier template).
    insurance: insurance ? { ...insurance, lead: insurance.lead.replace(/,?\s*[—–-]?\s*so most homeowners only pay their deductible/i, "") } : undefined,
    areas: find(pages, "", "areaMap"),
    services: find(pages, "", "services"),
    homeFaq: find(pages, "", "faq"),
    help: find(pages, "water-damage-restoration", "help"),
    ticks: find(pages, "water-damage-restoration", "pageHero")?.ticks ?? [],
    areaLinks,
  };
}

/** Area page for a city name, when the site has one. */
export function areaHref(blocks: SiteBlocks, city: string) {
  return blocks.areaLinks.get(city.toLowerCase().replace(/\./g, ""));
}

/** Related services: the site's service cards, the ones whose words appear in the title first, without links to itself. */
export function relatedServices(blocks: SiteBlocks, page: ContentPage) {
  const items = (blocks.services?.items ?? []).filter((s) => s.href && s.href !== `/${page.slug}/`);
  const words = page.title.toLowerCase();
  const score = (title: string) =>
    title
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length > 3 && words.includes(w)).length;
  return [...items].sort((a, b) => score(b.title) - score(a.title));
}

/** Home › (the post's category) › the page. "Uncategorized" is left out: it is WordPress's default bucket, not a real section. */
export function crumbs(page: ContentPage, category?: Category) {
  const cat = category && category.slug !== "uncategorized" ? category : undefined;
  return [{ label: "Home", href: "/" }, ...(cat ? [{ label: cat.title, href: `/category/${cat.slug}/` }] : []), { label: page.title }];
}

/** "December 2, 2026" from a post date. */
export function niceDate(d?: string) {
  if (!d) return "";
  const t = new Date(d.length === 10 ? `${d}T12:00:00Z` : d);
  return Number.isNaN(+t) ? "" : t.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export const stripRich = (s: string) => s.replace(/\*/g, "");

export type Settings = SiteSettings;

/**
 * The design's stylesheet is printed in a <style> tag by ContentPageView, not imported: an imported
 * stylesheet would be bundled into every page on the same route (old posts, service and area pages).
 * Comments and extra spaces are taken out once, when the module loads.
 */
export function minifyCss(css: string) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,>])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();
}
