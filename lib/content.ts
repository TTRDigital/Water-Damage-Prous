import "server-only";
import { cache } from "react";
import { sanityFetch } from "@/lib/sanity/fetch";
import { clean, merge } from "@/lib/merge";
import { fillMissingAlt } from "@/lib/seo-overrides";
import { withFinalHrefs } from "@/lib/links";
import { servedOnly } from "@/lib/service-area";
import { fallbackSettings } from "@/lib/data/site";
import { fallbackPages } from "@/lib/data/pages";
import { fallbackCategories, fallbackPosts, fallbackTextPages } from "@/lib/data/posts";
import { applySwaps, swapsFromCms, NO_SWAPS, type Swaps } from "@/lib/photo-swaps";
import type { Category, ContentPage, Img, Page, Post, Section, SiteSettings, TextPage } from "@/lib/types";
import { ADDITION_QUERY, additionPaths, type PageAdditionDoc } from "@/lib/page-addition";

/* ==========================================================================
   Content layer
   Every page reads through these functions. Sanity values win when present;
   anything missing falls back to lib/data, so the site works before the CMS
   is filled in, and an empty field never breaks a page.
   ========================================================================== */

/* ---------- GROQ fragments ---------- */

const IMG = `{ "src": asset->url, "file": asset->originalFilename, "alt": coalesce(alt, ""), "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }`;
const SEO = `seo{ title, description, noIndex, "image": ogImage${IMG} }`;

/** Sections: images resolved to { src, alt, width, height }; everything else as stored. */
const SECTIONS = `sections[]{
  ...,
  "image": image${IMG},
  "slides": slides[]{ label, "src": image.asset->url, "file": image.asset->originalFilename, "alt": coalesce(image.alt, ""), "width": image.asset->metadata.dimensions.width, "height": image.asset->metadata.dimensions.height },
  "items": items[]{ ..., "image": image${IMG} }
}`;

const PAGE = `{ "slug": coalesce(slug.current, ""), kind, name, order, ${SECTIONS}, footerLinkLabels[]{ label, href }, ${SEO} }`;
const BODY = `body`;

type Loose = Record<string, unknown>;
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/*
 * The seed uploads the old site's own files. While a Sanity photo is still the file the built-in
 * page has in the same place (same file name), the page keeps the old markup for it (the local
 * file with its WebP <source>, srcset and sizes, lib/data); the alt text from Sanity is used,
 * or the built-in one when Sanity's is empty.
 * A photo replaced in Sanity is served from Sanity.
 */
type Slot = string;
/** Path of a field, e.g. ".sections.split:image" (a section is told apart by its type). */
const field = (o: Loose, path: Slot, k: string) => `${path}.${path.endsWith(".sections") && typeof o._type === "string" ? `${o._type}:` : ""}${k}`;
function photoSlots(v: unknown, path: Slot = "", out = new Map<Slot, Img>()): Map<Slot, Img> {
  if (Array.isArray(v)) v.forEach((x) => photoSlots(x, path, out));
  else if (v && typeof v === "object") {
    const o = v as Loose;
    if (typeof o.src === "string" && o.src.startsWith("/images/")) {
      out.set(`${path}|${o.src.split("/").pop()}`, o as unknown as Img);
      // A photo that replaced a media-library file (lib/photos.ts): Sanity still holds the seeded copy under the old name.
      if (typeof o.was === "string") out.set(`${path}|${o.was}`, o as unknown as Img);
    }
    else for (const [k, x] of Object.entries(o)) photoSlots(x, field(o, path, k), out);
  }
  return out;
}

function localize<T>(cms: T, fallback: unknown): T {
  const slots = photoSlots(fallback);
  const walk = (v: unknown, path: Slot): unknown => {
    if (Array.isArray(v)) return v.map((x) => walk(x, path));
    if (!v || typeof v !== "object") return v;
    const o = v as Loose;
    if (typeof o.src === "string" && "file" in o) {
      const { file, src, width, height, ...rest } = o;
      const local = slots.get(`${path}|${file}`);
      // The seeded copy of a replaced photo keeps the new photo's own alt text (the seeded alt described the old one).
      const seeded = !!local?.was && local.was === file;
      return local ? { ...local, ...rest, alt: !seeded && typeof rest.alt === "string" && rest.alt.trim() ? rest.alt : local.alt } : { src, width, height, ...rest };
    }
    return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, walk(x, field(o, path, k))]));
  };
  return walk(cms, "") as T;
}

/** localize() for a list of documents, each against the built-in document with the same slug. */
function localizeAll<T extends { slug?: unknown }>(cms: T[] | null, fallback: { slug: string }[]): T[] | null {
  return cms?.map((d) => localize(d, fallback.find((f) => f.slug === d.slug))) ?? null;
}

/** Drops Sanity's internal keys and images without a file, so the components get the same shape as lib/data. */
function normalizeSection(raw: unknown): Section | null {
  const s = (raw ?? {}) as Loose;
  if (typeof s._type !== "string") return null;
  const out: Loose = {};
  for (const [k, v] of Object.entries(s)) {
    if (v === null || v === undefined) continue;
    if (k === "image" && !(v as Loose).src) continue;
    out[k] = v;
  }
  if ("items" in out) out.items = arr<Loose>(out.items).map((it) => Object.fromEntries(Object.entries(it).filter(([k, v]) => v !== null && !(k === "image" && !(v as Loose)?.src))));
  if ("slides" in out) out.slides = arr<Loose>(out.slides).filter((x) => x.src);
  for (const k of ["buttons", "ticks", "breadcrumb", "cards", "groups", "stats", "links", "paragraphs", "steps"]) if (k in out) out[k] = arr(out[k]);
  return out as Section;
}

/** CMS documents merge over the matching fallback (same slug); CMS-only documents are added. */
function mergeBySlug<T extends { slug: string }>(fallback: T[], cms: Partial<T>[] | null, blank: T, fix: (t: T) => T = (t) => t): T[] {
  if (!cms?.length) return fallback;
  const bySlug = new Map(fallback.map((f) => [f.slug, f]));
  const merged = cms.filter((c) => typeof c.slug === "string").map((c) => fix(merge(bySlug.get(c.slug as string) ?? { ...blank, slug: c.slug as string }, c)));
  const missing = fallback.filter((f) => !cms.some((c) => c.slug === f.slug));
  return [...merged, ...missing];
}

/* ---------- Site settings ---------- */

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const cms = await sanityFetch<Partial<SiteSettings>>(
    `*[_id == "siteSettings"][0]{ ..., "logo": logo${IMG}, "logoFull": logoFull${IMG} }`,
    {},
    ["siteSettings"],
  );
  const s = merge(fallbackSettings, localize(cms, fallbackSettings));
  // The CMS logo has no alt text (the query turns a missing alt into ""), which would override the fallback's. An empty alt counts as missing in
  // TTR OS's alt text check on every page (TTR-5679), so a blank one keeps the fallback's.
  if (s.logo && !s.logo.alt) s.logo = { ...s.logo, alt: fallbackSettings.logo.alt };
  return servedOnly(fillMissingAlt(withFinalHrefs(s)));
});

/* ---------- Section pages (home, about, contact, services, service areas) ---------- */

const blankPage: Page = { slug: "", kind: "company", name: "", order: 99, sections: [], seo: { title: "", description: "" } };

export const getPages = cache(async (): Promise<Page[]> => {
  const cms = await sanityFetch<Partial<Page>[]>(`*[_type == "page"] | order(order asc) ${PAGE}`, {}, ["page"]);
  const pages = mergeBySlug(fallbackPages, localizeAll(cms, fallbackPages), blankPage, (p) => ({ ...p, sections: p.sections.map(normalizeSection).filter((s): s is Section => !!s) }));
  return fillMissingAlt(withFinalHrefs(pages.sort((a, b) => a.order - b.order)));
});

/**
 * The TTR OS addition to the page at `path` (lib/page-addition.ts), newest first: published only, or its draft in a
 * signed TTR OS preview (lib/sanity/fetch.ts reads drafts only in draft mode).
 */
export const getPageAddition = cache(async (path: string): Promise<PageAdditionDoc | null> => {
  return sanityFetch<PageAdditionDoc | null>(ADDITION_QUERY.replace("$IMG", IMG), { paths: additionPaths(path) }, ["pageAddition"]);
});

export async function getPage(slug: string): Promise<Page | undefined> {
  return (await getPages()).find((p) => p.slug === slug);
}

/* ---------- Blog ---------- */

const blankPost: Post = { slug: "", title: "", date: "", category: "uncategorized", excerpt: "", body: [], seo: { title: "", description: "" } };

export const getPosts = cache(async (): Promise<Post[]> => {
  const cms = await sanityFetch<Partial<Post>[]>(
    `*[_type == "post" && defined(slug)]{ "slug": slug.current, title, date, "category": category->slug.current, excerpt, "image": image${IMG}, ${BODY}, css, comments, wpId, ttrDesign, ${SEO} }`,
    {},
    ["post"],
  );
  // Newest first. Posts with the same date keep the built-in order (the old site's), not the order Sanity answers in.
  const rank = (slug: string) => {
    const i = fallbackPosts.findIndex((f) => f.slug === slug);
    return i < 0 ? fallbackPosts.length : i;
  };
  return fillMissingAlt(withFinalHrefs(mergeBySlug(fallbackPosts, localizeAll(cms, fallbackPosts), blankPost))).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : rank(a.slug) - rank(b.slug)));
});

/**
 * True for the old site's own posts (the built-in ones in lib/data), which keep the old post template.
 * Any other post was made later in Sanity (TTR OS's pieces) and uses the new-page design.
 */
export function isOldSitePost(slug: string): boolean {
  return fallbackPosts.some((p) => p.slug === slug);
}

/**
 * True when a post shows in the new content page design: every post TTR OS made, and an old site post
 * once TTR OS has set its hidden `ttrDesign` field to "v2" (an approved rewrite, published from Sanity).
 * Old site posts without it keep the old post template.
 */
export function usesNewDesign(post: Pick<Post, "slug" | "ttrDesign">): boolean {
  return post.ttrDesign === "v2" || !isOldSitePost(post.slug);
}

export const getCategories = cache(async (): Promise<Category[]> => {
  const cms = await sanityFetch<Partial<Category>[]>(`*[_type == "category" && defined(slug)]{ "slug": slug.current, title, wpId, ${SEO} }`, {}, ["category"]);
  return mergeBySlug(fallbackCategories, cms, { slug: "", title: "", seo: { title: "", description: "" } });
});

/* ---------- Text pages (the Alexandria page) ---------- */

const blankText: TextPage = { slug: "", title: "", body: [], seo: { title: "", description: "" } };

export const getTextPages = cache(async (): Promise<TextPage[]> => {
  const cms = await sanityFetch<Partial<TextPage>[]>(`*[_type == "textPage" && defined(slug)]{ "slug": slug.current, title, ${BODY}, wpId, ${SEO} }`, {}, ["textPage"]);
  return fillMissingAlt(withFinalHrefs(mergeBySlug(fallbackTextPages, cms, blankText)));
});

/* ---------- New pages (Sanity type "contentPage") ---------- */

/**
 * Pages added in Sanity after the move, shown at /<slug>/ in the main design (components/pages/ContentPageView.tsx).
 * There is no built-in copy: with nothing in Sanity this is an empty list and the site is as it was.
 * A document without a title or an address is left out.
 */
/** A Sanity photo as the components take it; nothing when no file is set. */
const img = (v: unknown): Img | undefined => {
  const o = (v ?? {}) as Loose;
  return typeof o.src === "string" && o.src ? { src: o.src, alt: typeof o.alt === "string" ? o.alt : "", width: Number(o.width) || 0, height: Number(o.height) || 0 } : undefined;
};

export const getContentPages = cache(async (): Promise<ContentPage[]> => {
  const cms = await sanityFetch<(Partial<ContentPage> | null)[]>(
    `*[_type == "contentPage" && defined(slug.current) && defined(title)]{ "slug": slug.current, title, intro, "image": image${IMG}, ${BODY}, structuredData, ${SEO} }`,
    {},
    ["contentPage"],
  );
  const pages = arr<Loose>(cms)
    .filter((c) => c && typeof c.slug === "string" && c.slug && typeof c.title === "string" && c.title.trim())
    .map((c): ContentPage => {
      const seo = clean((c.seo ?? {}) as Loose) as Partial<ContentPage["seo"]>;
      const image = img(c.image);
      const share = img(seo.image);
      return {
        slug: c.slug as string,
        title: c.title as string,
        ...(typeof c.intro === "string" && c.intro.trim() ? { intro: c.intro } : {}),
        ...(image ? { image } : {}),
        body: arr<ContentPage["body"][number]>(c.body).filter((b) => b && b._type === "block"),
        ...(typeof c.structuredData === "string" && c.structuredData.trim() ? { structuredData: c.structuredData } : {}),
        // The page title is the fallback for the browser title.
        seo: { title: seo.title || (c.title as string), description: seo.description || "", ...(seo.noIndex ? { noIndex: true } : {}), ...(share ? { image: share } : {}) },
      };
    });
  return fillMissingAlt(withFinalHrefs(pages));
});

/* ---------- Photo and word swaps (TTR-6226) ---------- */

/** A built-in page's photo and word swaps (lib/photo-swaps.ts), published only. None when Sanity has none or can't be reached: the page shows as it is. */
export const getSwaps = cache(async (path: string): Promise<Swaps> => {
  const raw = await sanityFetch<Record<string, unknown>>(`*[_type == "photoSwaps" && path == $path && !(_id in path("drafts.**"))][0]{"swaps": swaps[]{_key, from, "image": image${IMG}}, textSwaps}`, { path }, ["photoSwaps"]);
  return raw ? swapsFromCms(raw, (v) => (typeof v.src === "string" && v.src && Number(v.width) && Number(v.height) ? { src: v.src, alt: typeof v.alt === "string" ? v.alt : "", width: Number(v.width), height: Number(v.height) } : null)) : NO_SWAPS;
});
/** The page's shown content with its swaps applied. Never used for metadata or JSON-LD, which keep the built-in copy. */
export async function swapped<T>(path: string, value: T): Promise<T> {
  return applySwaps(value, await getSwaps(path));
}
