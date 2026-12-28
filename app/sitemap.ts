import type { MetadataRoute } from "next";
import { getCategories, getContentPages, getPages, getPosts, getTextPages } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { legalPages } from "@/lib/data/legal";

// Written at each visit: as a stored file, sites like this one kept serving the list made at deploy time on Vercel, so
// pages published later were missing from it. The content itself is still kept for 5 minutes (lib/sanity/fetch.ts).
export const dynamic = "force-dynamic";

/** Every indexable page. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, posts, cats, texts, added] = await Promise.all([getPages(), getPosts(), getCategories(), getTextPages(), getContentPages()]);
  // A new Sanity page never takes an address the site already has (app/(site)/[slug]/page.tsx), so it is not listed twice.
  const taken = new Set([...pages, ...posts, ...texts].map((x) => x.slug));
  const entry = (path: string, priority: number, lastModified?: string) => ({ url: absoluteUrl(path), changeFrequency: "monthly" as const, priority, ...(lastModified ? { lastModified } : {}) });
  return [
    ...pages.filter((p) => !p.seo.noIndex).map((p) => entry(p.slug ? `/${p.slug}/` : "/", p.slug ? (p.kind === "service" ? 0.8 : 0.7) : 1)),
    ...texts.filter((t) => !t.seo.noIndex).map((t) => entry(`/${t.slug}/`, 0.7)),
    ...added.filter((c) => !c.seo.noIndex && !taken.has(c.slug)).map((c) => entry(`/${c.slug}/`, 0.7)),
    ...posts.filter((p) => !p.seo.noIndex).map((p) => entry(`/${p.slug}/`, 0.6, p.date)),
    ...cats.filter((c) => !c.seo.noIndex).map((c) => entry(`/category/${c.slug}/`, 0.3)),
    // Privacy and Accessibility: listed once approved (draft: false in lib/data/legal.ts), if no other page has the address.
    ...legalPages.filter((l) => !l.draft && !taken.has(l.slug) && !added.some((c) => c.slug === l.slug)).map((l) => entry(`/${l.slug}/`, 0.2)),
  ];
}
