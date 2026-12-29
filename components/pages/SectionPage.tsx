import type { Page, Section } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { breadcrumbSchema, faqSchema, pageBreadcrumbs, pageFaqs } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { JsonLd } from "@/components/ui/JsonLd";

/** A page built from sections (home, about, contact, services, service areas). */
export async function SectionPage({ page }: { page: Page }) {
  const settings = await getSiteSettings();
  const faqs = pageFaqs(page);
  const crumbs = pageBreadcrumbs(page);
  const sections = await withReviews(page);
  return (
    <SiteShell path={page.slug ? `/${page.slug}/` : "/"} onHome={page.slug === ""} footerLinkLabels={page.footerLinkLabels}>
      {crumbs ? <JsonLd data={breadcrumbSchema(crumbs)} /> : null}
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      <Sections sections={sections} settings={settings} trackPage={page.slug || "home"} />
    </SiteShell>
  );
}

/**
 * The real Google reviews (the home page's Reviews section) also show on About and every service page, before
 * the city links (or the FAQ, or the form), unless the page has its own Reviews section. Added here, not in
 * Sanity, so the live site's pages are unchanged.
 */
async function withReviews(page: Page): Promise<Section[]> {
  if (page.kind === "home") return homeOrder(page.sections);
  if ((page.kind !== "service" && page.slug !== "about") || page.sections.some((s) => s._type === "reviews")) return page.sections;
  const reviews = (await getPages()).find((p) => p.kind === "home")?.sections.find((s) => s._type === "reviews");
  if (!reviews) return page.sections;
  const at = ["cities", "faq", "help"].map((t) => page.sections.findIndex((s) => s._type === t)).find((i) => i >= 0) ?? page.sections.length;
  return [...page.sections.slice(0, at), reviews, ...page.sections.slice(at)];
}

/**
 * The home page in the redesign's order (after Alpha and Ora World): the hero, the reasons,
 * the services, insurance, recent jobs, reviews and questions, and the inquiry form last, right before the
 * footer's call band. Same sections and words as the live home page, only the order differs; anything not
 * listed keeps its place at the end.
 */
const HOME_ORDER: Section["_type"][] = ["homeHero", "benefits", "services", "insurance", "projects", "reviews", "faq", "help"];
function homeOrder(sections: Section[]): Section[] {
  const rank = (s: Section) => {
    const i = HOME_ORDER.indexOf(s._type);
    return i < 0 ? HOME_ORDER.length : i;
  };
  return sections
    .map((s, i) => ({ s, i }))
    .sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i)
    .map((x) => x.s);
}

/** The first photo of a page, for Open Graph. */
export function pageImage(page: Page) {
  for (const s of page.sections) {
    if (s._type === "homeHero" && s.slides[0]) return s.slides[0];
    if (s._type === "pageHero" && s.image) return s.image;
  }
  return undefined;
}
