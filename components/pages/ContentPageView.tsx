import type { ReactNode } from "react";
import type { ContentPage, FaqSection, Img, Page, PageHeroSection, PtBlock, Section } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { breadcrumbSchema, customSchemas, faqSchema, postFaqs } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { Photo } from "@/components/ui/Photo";
import { JsonLd } from "@/components/ui/JsonLd";

/*
 * A new page made in Sanity (type "contentPage"), laid out like the site's service pages, from the
 * site's own sections and words (no new text):
 *
 *   photo hero (title, the line under it, the call and "Get Help Now" buttons and the ticks of the
 *   service pages) > the trust strip > the text, cut at its h2 headings into the service pages'
 *   blocks (the first beside a photo, the rest in white and grey bands, the insurance band between,
 *   an FAQ heading with only questions and answers as the site's accordion) > the home page's
 *   services grid (related services) > the "Tell us what happened" form, then the footer's call band.
 *
 * The hero photo, buttons, ticks, insurance band and form are the Water Damage Restoration page's
 * (the photo beside the text is the Emergency Water Damage page's, the services grid the home
 * page's), read through getPages() so an edit in Sanity shows here too.
 * Anything missing there is left out, never made up. A photo set on the page in Sanity is the hero.
 */

const SOURCE = "water-damage-restoration";
// The photo beside the first part: the Emergency Water Damage page's (a technician extracting water in a home). The
// Water Damage Restoration page's split photo shows a house on fire, which would not suit most water pages.
const PHOTO_SOURCE = "emergency-water-damage";

const text = (b: PtBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");

/** The text cut before each h2: the part before the first h2 (if any), then one part per h2. */
function chunks(body: PtBlock[]): PtBlock[][] {
  const out: PtBlock[][] = [];
  for (const b of body) {
    if (b.style === "h2" && !b.listItem) out.push([b]);
    else if (out.length) out[out.length - 1].push(b);
    else out.push([b]);
  }
  return out;
}

/**
 * An "FAQ" part the accordion can show word for word: an h2 with "frequently asked questions", then
 * only h3 questions and plain paragraphs without links (the accordion shows plain text). Else null.
 */
function faqPart(part: PtBlock[]): FaqSection | null {
  const [head, ...rest] = part;
  if (head?.style !== "h2" || !/frequently asked questions/i.test(text(head))) return null;
  const plain = rest.every((b) => !b.listItem && (b.style === "h3" || (b.style === "normal" && !(b.markDefs ?? []).length)));
  const faqs = postFaqs(part);
  if (!plain || !faqs.length || faqs.length !== rest.filter((b) => b.style === "h3").length) return null;
  return { _type: "faq", heading: text(head), items: faqs };
}

function find<T extends Section["_type"]>(page: Page | undefined, type: T) {
  return page?.sections.find((s): s is Extract<Section, { _type: T }> => s._type === type);
}

/** The first part of the text beside a photo, in the service pages' split block. */
function TextSplit({ blocks, image }: { blocks: PtBlock[]; image: Img }) {
  return (
    <section className="wdp-split wdp-section wdp-ctext">
      <div className="wdp-container wdp-split__grid">
        <div className="wdp-split__body wdp-text__body">
          <PortableBody blocks={blocks} />
        </div>
        <div className="wdp-split__img">
          <Photo img={image} sizes="(max-width:820px) 100vw, 45vw" />
        </div>
      </div>
    </section>
  );
}

function TextBand({ blocks, paper }: { blocks: PtBlock[]; paper: boolean }) {
  return (
    <section className={paper ? "wdp-section wdp-text wdp-text--paper" : "wdp-section wdp-text"}>
      <div className="wdp-container">
        <div className="wdp-text__body">
          <PortableBody blocks={blocks} />
        </div>
      </div>
    </section>
  );
}

export async function ContentPageView({ page }: { page: ContentPage }) {
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);
  const source = pages.find((p) => p.slug === SOURCE);
  const home = pages.find((p) => p.slug === "");
  const srcHero = find(source, "pageHero");
  const srcSplit = find(pages.find((p) => p.slug === PHOTO_SOURCE), "split") ?? find(source, "split");
  const insurance = find(source, "insurance");
  const help = find(source, "help");
  const services = find(home, "services");

  const heroImage = page.image ?? srcHero?.image;
  const hero: PageHeroSection = {
    _type: "pageHero",
    variant: heroImage ? "default" : "contact",
    image: heroImage,
    breadcrumb: [{ label: "Home", href: "/" }, { label: page.title }],
    heading: page.title,
    sub: page.intro ?? "",
    // The service pages' buttons: the call button, and "Get Help Now" only when the form it jumps to is on the page.
    buttons: (srcHero?.buttons.length ? srcHero.buttons : [{ label: settings.phone, href: settings.phoneHref, style: "primary" as const, phoneIcon: true }]).filter(
      (b) => b.href !== "#help" || !!help,
    ),
    ticks: srcHero?.ticks ?? [],
  };

  const parts = chunks(page.body);
  const faqIndex = parts.findIndex((p) => faqPart(p));
  const faq = faqIndex >= 0 ? faqPart(parts[faqIndex]) : null;
  const textParts = faq ? parts.filter((_, i) => i !== faqIndex) : parts;
  const [first, ...rest] = textParts;
  // The insurance band breaks up a long text halfway, as it sits mid-page on the service pages.
  const bandAt = rest.length >= 3 ? Math.ceil(rest.length / 2) : rest.length;

  const faqs = postFaqs(page.body);
  let n = 1;
  const section = (s: Section) => <Sections key={`x${n}`} sections={[s]} settings={settings} trackPage={page.slug} startIndex={n++} />;
  return (
    <SiteShell>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}/` }])} />
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <Sections sections={[hero, { _type: "trust" }]} settings={settings} trackPage={page.slug} />
      {first ? srcSplit?.image ? <TextSplit blocks={first} image={srcSplit.image} /> : <TextBand blocks={first} paper={false} /> : null}
      {rest.map((blocks, i) => (
        <TextBandOrBreak key={blocks[0]._key ?? i} blocks={blocks} paper={i % 2 === 0}>
          {insurance && i === bandAt ? section(insurance) : null}
        </TextBandOrBreak>
      ))}
      {insurance && bandAt === rest.length ? section(insurance) : null}
      {services ? section({ ...services, anchor: undefined }) : null}
      {faq ? section(faq) : null}
      {help ? section(help) : null}
    </SiteShell>
  );
}

/** A text band, with the band that goes before it (if any). */
function TextBandOrBreak({ blocks, paper, children }: { blocks: PtBlock[]; paper: boolean; children?: ReactNode }) {
  return (
    <>
      {children}
      <TextBand blocks={blocks} paper={paper} />
    </>
  );
}
