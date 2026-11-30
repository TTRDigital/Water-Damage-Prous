import type { ContentPage, PageHeroSection, PtBlock, Section, SiteSettings } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { breadcrumbSchema, customSchemas, faqSchema, postFaqs } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";

/*
 * A new page made in Sanity (type "contentPage"), content first (Kia, Nov 30):
 *
 *   the site's photo hero (title, the line under it, the call button and the service pages' ticks)
 *   > the trust strip, without the "5.0 Google" badge
 *   > one readable centered column: the opening text (before the first h2) as a quiet card, then
 *     each h2 part after a thin divider; an FAQ part's h3 questions as the site's accordion
 *   > the insurance band (without its "most homeowners only pay their deductible" clause)
 *   > the home page's services grid (related services: text cards with small icons)
 *   > the footer, whose call band is the page's one call band.
 *
 * No photos in the body: the page's own text has none. The hero, ticks and insurance band are the
 * Water Damage Restoration page's and the services grid the home page's, read through getPages() so
 * an edit in Sanity shows here too. Anything missing there is left out, never made up. A photo set
 * on the page in Sanity is the hero.
 */

const SOURCE = "water-damage-restoration";

const text = (b: PtBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");

/** The text cut before each h2: the part before the first h2 (if any), then one part per h2. */
function chunks(body: PtBlock[]): { opening: PtBlock[]; parts: PtBlock[][] } {
  const opening: PtBlock[] = [];
  const parts: PtBlock[][] = [];
  for (const b of body) {
    if (b.style === "h2" && !b.listItem) parts.push([b]);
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
  if (head?.style !== "h2" || !/frequently asked questions|\bfaqs?\b/i.test(text(head))) return null;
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

function Faq({ part, id }: { part: NonNullable<ReturnType<typeof faqPart>>; id: string }) {
  return (
    <>
      <PortableBody blocks={[part.head, ...part.before]} />
      <div className="wdp-faq">
        {part.items.map((it, i) => (
          <div key={it.q._key ?? i} className="wdp-qa">
            <button type="button" className="wdp-qa__q" aria-expanded="false" aria-controls={`${id}-a${i}`}>
              {text(it.q)} <span className="pl" aria-hidden="true">+</span>
            </button>
            <div className="wdp-qa__a" id={`${id}-a${i}`} role="region">
              <div>
                <PortableBody blocks={it.a} />
              </div>
            </div>
          </div>
        ))}
      </div>
      {part.after.length ? <PortableBody blocks={part.after} /> : null}
    </>
  );
}

export async function ContentPageView({ page }: { page: ContentPage }) {
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);
  const srcHero = find(SOURCE, pages, "pageHero");
  const insurance = find(SOURCE, pages, "insurance");
  const services = find("", pages, "services");

  const heroImage = page.image ?? srcHero?.image;
  // The service pages' call button. Their "Get Help Now" jumps to the form, which these pages do not have.
  const call = (srcHero?.buttons ?? []).filter((b) => b.href.startsWith("tel:"));
  const hero: PageHeroSection = {
    _type: "pageHero",
    variant: heroImage ? "default" : "contact",
    image: heroImage,
    breadcrumb: [{ label: "Home", href: "/" }, { label: page.title }],
    heading: page.title,
    sub: page.intro ?? "",
    buttons: call.length ? call : [{ label: settings.phone, href: settings.phoneHref, style: "primary", phoneIcon: true }],
    ticks: srcHero?.ticks ?? [],
  };
  // The trust strip without the Google rating badge on these pages.
  const trustSettings: SiteSettings = { ...settings, trustBadges: settings.trustBadges.filter((b) => !/google/i.test(b)) };

  const { opening, parts } = chunks(page.body);
  const faqs = postFaqs(page.body);
  return (
    <SiteShell>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}/` }])} />
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <Sections sections={[hero, { _type: "trust" }]} settings={trustSettings} trackPage={page.slug} />
      {opening.length || parts.length ? (
        <article className="wdp-cpage">
          <div className="wdp-container">
            <div className="wdp-cpage__col wdp-text__body">
              {opening.length ? (
                <div className="wdp-cpage__lead">
                  <PortableBody blocks={opening} />
                </div>
              ) : null}
              {parts.map((part, i) => {
                const faq = faqPart(part);
                return (
                  <section key={part[0]._key ?? i} className="wdp-cpage__part">
                    {faq ? <Faq part={faq} id={`cfaq${i}`} /> : <PortableBody blocks={part} />}
                  </section>
                );
              })}
            </div>
          </div>
        </article>
      ) : null}
      <Sections
        sections={[
          ...(insurance ? [{ ...insurance, lead: insurance.lead.replace(/,?\s*[—–-]?\s*so most homeowners only pay their deductible/i, "") }] : []),
          ...(services ? [{ ...services, anchor: undefined }] : []),
        ]}
        settings={settings}
        trackPage={page.slug}
        startIndex={2}
      />
    </SiteShell>
  );
}
