import { Fragment, type ReactNode } from "react";
import type { Category, ContentPage, PageHeroSection, Post, PtBlock, Section, SiteSettings } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { articleSchema, breadcrumbSchema, customSchemas, faqSchema, postFaqs } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";

/*
 * A new page made in Sanity (type "contentPage"), built like the site's Water Damage Restoration
 * service page (/water-damage-restoration/), with its own wdp-* sections and styles:
 *
 *   that page's photo hero (call button with the pulse, "Get Help Now", the three ticks)
 *   > the trust strip (without the "5.0 Google" badge on these pages)
 *   > the text as the service page's section bands: each h2 is a centered section heading over a
 *     readable column, the bands alternate white and the design's grey; the insurance band
 *     (without "so most homeowners only pay their deductible") sits halfway
 *   > the home page's services grid (related services)
 *   > an FAQ part as the service page's FAQ band and accordion
 *   > the "Tell us what happened" form (without its 5.0 stars line on these pages)
 *   > the footer with its call band.
 *
 * No photos in the body. The hero, insurance band and form are that page's, the services grid the
 * home page's, read through getPages() so an edit in Sanity shows here too. Anything missing there is
 * left out, never made up. A photo set on the page in Sanity is the hero.
 *
 * Posts TTR OS makes use it too (postAsPage below); the old site's own posts keep the old template.
 */

/** A TTR OS post as a new page: same title, text, photo and SEO; it keeps its BlogPosting data and category crumb. */
/** The mark TTR OS's design check looks for: only pages this template renders carry it. */
export const TTR_DESIGN = "wdp-v1";

export function postAsPage(post: Post): ContentPage {
  return { slug: post.slug, title: post.title, body: post.body, ...(post.image ? { image: post.image } : {}), seo: post.seo };
}

const SOURCE = "water-damage-restoration";

const text = (b: PtBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");
const isH2 = (b: PtBlock) => b.style === "h2" && !b.listItem;

/** The text cut before each h2: the part before the first h2 (if any), then one part per h2. */
function chunks(body: PtBlock[]): { opening: PtBlock[]; parts: PtBlock[][] } {
  const opening: PtBlock[] = [];
  const parts: PtBlock[][] = [];
  for (const b of body) {
    if (isH2(b)) parts.push([b]);
    else if (parts.length) parts[parts.length - 1].push(b);
    else opening.push(b);
  }
  return { opening, parts };
}

/** A note after the answers (a quote box or small print) is not part of the last answer. */
const isNote = (b: PtBlock) => b.style === "blockquote" || b.style === "small";

/**
 * An FAQ part: an h2 with "frequently asked questions" or "FAQ" and h3 questions. Every block is
 * kept: the text before the first question, each question with its answer (links and lists too),
 * and any notes after the last answer.
 */
function faqPart(part: PtBlock[]) {
  const [head, ...rest] = part;
  if (!head || !isH2(head) || !/frequently asked questions|\bfaqs?\b/i.test(text(head))) return null;
  const first = rest.findIndex((b) => b.style === "h3" && !b.listItem);
  if (first < 0) return null;
  const items: { q: PtBlock; a: PtBlock[] }[] = [];
  let i = first;
  for (; i < rest.length; i++) {
    const b = rest[i];
    if (b.style === "h3" && !b.listItem) items.push({ q: b, a: [] });
    else if (isNote(b)) break;
    else items[items.length - 1].a.push(b);
  }
  return { head, before: rest.slice(0, first), items, after: rest.slice(i) };
}

function find<T extends Section["_type"]>(slug: string, pages: Awaited<ReturnType<typeof getPages>>, type: T) {
  return pages.find((p) => p.slug === slug)?.sections.find((s): s is Extract<Section, { _type: T }> => s._type === type);
}

/** A service-page section band: the h2 as the centered section heading, then the text in a readable column. */
function Band({ blocks, id, paper, className = "", children }: { blocks: PtBlock[]; id: string; paper: boolean; className?: string; children?: ReactNode }) {
  const head = blocks[0] && isH2(blocks[0]) ? blocks[0] : null;
  const rest = head ? blocks.slice(1) : blocks;
  return (
    <section className={`wdp-section wdp-cband${paper ? " wdp-cband--paper" : ""} ${className}`.trim()} aria-labelledby={head ? id : undefined}>
      <div className="wdp-container">
        {head ? (
          <div className="wdp-section-head">
            <h2 id={id}>{text(head)}</h2>
          </div>
        ) : null}
        <div className="wdp-text__body wdp-cband__col">
          {rest.length ? <PortableBody blocks={rest} /> : null}
          {children}
        </div>
      </div>
    </section>
  );
}

function FaqBand({ part, id }: { part: NonNullable<ReturnType<typeof faqPart>>; id: string }) {
  return (
    <section className="wdp-faqwrap wdp-section wdp-cfaq" aria-labelledby={id}>
      <div className="wdp-container">
        <div className="wdp-section-head">
          <h2 id={id}>{text(part.head)}</h2>
        </div>
        {part.before.length ? (
          <div className="wdp-text__body wdp-cband__col">
            <PortableBody blocks={part.before} />
          </div>
        ) : null}
        <div className="wdp-faq">
          {part.items.map((it, i) => (
            <div key={it.q._key ?? i} className="wdp-qa">
              <button type="button" className="wdp-qa__q" aria-expanded="false" aria-controls={`${id}-a${i}`}>
                {text(it.q)} <span className="pl" aria-hidden="true">+</span>
              </button>
              <div className="wdp-qa__a" id={`${id}-a${i}`} role="region">
                <div className="wdp-text__body">
                  <PortableBody blocks={it.a} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {part.after.length ? (
          <div className="wdp-text__body wdp-cband__col wdp-cfaq__after">
            <PortableBody blocks={part.after} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

export async function ContentPageView({ page, post, category }: { page: ContentPage; post?: Post; category?: Category }) {
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);
  const srcHero = find(SOURCE, pages, "pageHero");
  const insurance = find(SOURCE, pages, "insurance");
  const help = find(SOURCE, pages, "help");
  const services = find("", pages, "services");

  const heroImage = page.image ?? srcHero?.image;
  const hero: PageHeroSection = {
    _type: "pageHero",
    variant: heroImage ? "default" : "contact",
    image: heroImage,
    breadcrumb: [{ label: "Home", href: "/" }, ...(category ? [{ label: category.title, href: `/category/${category.slug}/` }] : []), { label: page.title }],
    heading: page.title,
    sub: page.intro ?? "",
    // The service page's buttons; "Get Help Now" only while the form it jumps to is on the page.
    buttons: (srcHero?.buttons.length ? srcHero.buttons : [{ label: settings.phone, href: settings.phoneHref, style: "primary" as const, phoneIcon: true }]).filter(
      (b) => b.href !== "#help" || !!help,
    ),
    ticks: srcHero?.ticks ?? [],
  };
  // The trust strip without the Google rating badge on these pages.
  const trustSettings: SiteSettings = { ...settings, trustBadges: settings.trustBadges.filter((b) => !/google/i.test(b)) };
  const band = insurance ? { ...insurance, lead: insurance.lead.replace(/,?\s*[—–-]?\s*so most homeowners only pay their deductible/i, "") } : null;

  const { opening, parts } = chunks(page.body);
  const faqIndex = parts.findIndex((p) => faqPart(p));
  const faq = faqIndex >= 0 ? faqPart(parts[faqIndex]) : null;
  const textParts = faq ? parts.filter((_, i) => i !== faqIndex) : parts;
  // The opening text is the first band; the insurance band goes halfway through a long text, else after it.
  const bands = opening.length ? [opening, ...textParts] : textParts;
  const bandAt = bands.length >= 4 ? Math.ceil(bands.length / 2) : bands.length;

  const faqs = postFaqs(page.body);
  const one = (s: Section, n: number) => <Sections sections={[s]} settings={settings} trackPage={page.slug} startIndex={n} />;
  return (
    <SiteShell ttrDesign={TTR_DESIGN}>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          ...(category ? [{ name: category.title, path: `/category/${category.slug}/` }] : []),
          { name: page.title, path: `/${page.slug}/` },
        ])}
      />
      {post ? <JsonLd data={articleSchema(post)} /> : null}
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <Sections sections={[hero, { _type: "trust" }]} settings={trustSettings} trackPage={page.slug} />
      {bands.map((blocks, i) => (
        <Fragment key={blocks[0]?._key ?? i}>
          {band && i === bandAt ? one(band, 2) : null}
          <Band blocks={blocks} id={`cb${i}-h`} paper={i % 2 === 1} className={i === 0 && blocks === opening ? "wdp-cband--lead" : ""} />
        </Fragment>
      ))}
      {band && bandAt === bands.length ? one(band, 2) : null}
      {services ? one({ ...services, anchor: undefined }, 3) : null}
      {faq ? <FaqBand part={faq} id="cfaq-h" /> : null}
      {help ? <div className="wdp-cpage-form">{one(help, 4)}</div> : null}
    </SiteShell>
  );
}
