import { Fragment, type ReactNode } from "react";
import type { Category, ContentPage, Img, PageHeroSection, Post, PtBlock, Section, SiteSettings } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { articleSchema, breadcrumbSchema, customSchemas, faqSchema } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";
import { JobPicture, TTR_DESIGN, crumbs, faqForSchema, photosFor, splitBody, text, type Faq, type JobPhoto, type Part } from "@/components/pages/v2/shared";
import { templateCss } from "@/components/pages/v2/template.styles";

export { postAsPage } from "@/components/pages/v2/shared";

/*
 * TTR OS content pages (TTR-3659, mark wdp-v2), drawn with the site's own service page: the live
 * Water Damage Restoration page (/water-damage-restoration/), its components and its wdp-* styles, so a
 * new page looks like it was always part of the site:
 *
 *   that page's photo hero (title, call button with the pulse, "Get Help Now", the three ticks)
 *   > its proof strip and the trust strip
 *   > the text: the opening and every other section as its split block (text beside a job photo from
 *     the site's own library), the rest as its centered section bands, white and grey in turn
 *   > its insurance band, halfway through a long text
 *   > the home page's services grid (related services)
 *   > its "Serving your city" links > the FAQ as its accordion > its "Tell us what happened" form
 *   > the footer with its call band.
 *
 * Everything shown comes from the site's pages (read through getPages(), so a Sanity edit shows here too)
 * or the page's own text; a missing part is left out, never made up. The "5.0 Google" badges and the form's stars
 * stay out, as in PR 16; the real Google reviews band of the home page is shown before the cities (TTR-6238, TTR-5413).
 * Used by new pages (contentPage), posts TTR OS makes, and the old site's posts once TTR OS sets
 * ttrDesign "v2" on them (an approved update, so the page switches only when it is published).
 */

const SOURCE = "water-damage-restoration";

function find<T extends Section["_type"]>(pages: Awaited<ReturnType<typeof getPages>>, slug: string, type: T) {
  return pages.find((p) => p.slug === slug)?.sections.find((s): s is Extract<Section, { _type: T }> => s._type === type);
}

/** A job photo as the site's Photo component takes it (WebP srcset, the hero preloaded with high priority). */
function asImg(p: JobPhoto): Img {
  return {
    src: `/images/v2/${p.key}-800.jpg`,
    alt: p.alt,
    width: p.w,
    height: p.h,
    picture: {
      webp: p.widths.map((w) => `/images/v2/${p.key}-${w}.webp ${w}w`).join(", "),
      // Behind the hero's dark scrim a lighter file is enough on phones (the 640 px copy), the LCP image there.
      webpSizes: "(max-width: 640px) 70vw, 100vw",
      srcset: `/images/v2/${p.key}-800.jpg 800w`,
      sizes: "100vw",
      fetchPriority: "high",
      decoding: "async",
    },
  };
}

/** The service page's split block: a section of the text beside a job photo. */
function SplitPart({ id, title, blocks, photo, flip, lead, kicker }: { id: string; title?: string; blocks: PtBlock[]; photo: JobPhoto; flip: boolean; lead?: boolean; kicker?: string }) {
  return (
    <section className={`wdp-split wdp-section wdp-csplit${flip ? " wdp-csplit--flip" : ""}${lead ? " wdp-csplit--lead" : ""}`} aria-labelledby={title ? id : undefined}>
      <div className="wdp-container wdp-split__grid">
        <div className="wdp-split__body">
          {kicker ? <p className="wdp-kicker">{kicker}</p> : null}
          {title ? <h2 id={id}>{title}</h2> : null}
          <div className="wdp-text__body">
            <PortableBody blocks={blocks} />
          </div>
        </div>
        <div className="wdp-split__img">
          <JobPicture photo={photo} sizes="(max-width:820px) calc(100vw - 40px), 45vw" />
        </div>
      </div>
    </section>
  );
}

/** The service page's centered section band: the h2 as the section heading, the text in a readable column. */
function Band({ part, paper, children }: { part: Part; paper: boolean; children?: ReactNode }) {
  return (
    <section className={`wdp-section wdp-cband${paper ? " wdp-cband--paper" : ""}`} aria-labelledby={part.id}>
      <div className="wdp-container">
        <div className="wdp-section-head">
          <h2 id={part.id}>{part.title}</h2>
        </div>
        <div className="wdp-text__body wdp-cband__col">
          <PortableBody blocks={part.blocks} />
          {children}
        </div>
      </div>
    </section>
  );
}

/** The service page's FAQ band and accordion, with the article's own questions and answers (links kept). */
function FaqBand({ faq, id }: { faq: Faq; id: string }) {
  return (
    <section className="wdp-faqwrap wdp-section wdp-cfaq" aria-labelledby={id}>
      <div className="wdp-container">
        <div className="wdp-section-head">
          <p className="wdp-kicker">FAQ</p>
          <h2 id={id}>{faq.title}</h2>
        </div>
        {faq.before.length ? (
          <div className="wdp-text__body wdp-cband__col">
            <PortableBody blocks={faq.before} />
          </div>
        ) : null}
        <div className="wdp-faq">
          {faq.items.map((it, i) => (
            <div key={i} className="wdp-qa">
              <button type="button" className="wdp-qa__q" aria-expanded="false" aria-controls={`${id}-a${i}`}>
                {it.q} <span className="pl" aria-hidden="true">+</span>
              </button>
              <div className="wdp-qa__a" id={`${id}-a${i}`} role="region">
                <div className="wdp-text__body">
                  <PortableBody blocks={it.a} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {faq.after.length ? (
          <div className="wdp-text__body wdp-cband__col wdp-cfaq__after">
            <PortableBody blocks={faq.after} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

export async function ContentPageView({ page, post, category }: { page: ContentPage; post?: Post; category?: Category }) {
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);
  const srcHero = find(pages, SOURCE, "pageHero");
  const proof = find(pages, SOURCE, "proof");
  const insurance = find(pages, SOURCE, "insurance");
  const cities = find(pages, SOURCE, "cities");
  const help = find(pages, SOURCE, "help");
  const services = find(pages, "", "services");
  const reviews = find(pages, "", "reviews");

  const { answer, intro, parts, faq } = splitBody(page.body);
  const photos = photosFor(page.title);
  const inline = [photos.inline[0], photos.inline[1], photos.inline[3], photos.inline[2]];

  // The hero: that page's, with this page's title, a job photo for its topic and its short answer when it is short.
  const answerText = answer ? text(answer) : "";
  const hero: PageHeroSection = {
    _type: "pageHero",
    variant: "default",
    image: asImg(photos.hero),
    breadcrumb: crumbs(page, category),
    heading: page.title.replace(/\*/g, ""),
    // The line under the title: the page's own intro, else its short answer or meta description when short, else the service page's line.
    sub: page.intro ?? (answerText && answerText.length <= 260 ? answerText : page.seo.description && page.seo.description.length <= 200 ? page.seo.description : (srcHero?.sub ?? "")),
    buttons: (srcHero?.buttons.length ? srcHero.buttons : [{ label: settings.phone, href: settings.phoneHref, style: "primary" as const, phoneIcon: true, pulse: true }]).filter((b) => b.href !== "#help" || !!help),
    ticks: srcHero?.ticks ?? [],
  };
  const heroUsedAnswer = !page.intro && !!answer && hero.sub === answerText;
  // No rating claims on these pages: the proof strip without its rating, the trust strip without the Google badge.
  const proofNoRating = proof ? { ...proof, items: proof.items.filter((it) => it.mark !== "star" && !/rating/i.test(it.label)) } : null;
  const trustSettings: SiteSettings = { ...settings, trustBadges: settings.trustBadges.filter((b) => !/google/i.test(b)) };
  const insuranceBand = insurance ? { ...insurance, lead: insurance.lead.replace(/,?\s*[—–-]?\s*so most homeowners only pay their deductible/i, "") } : null;

  // The opening (the short answer, unless the hero shows it, and any text before the first heading) beside the first photo.
  const opening = [...(answer && !heroUsedAnswer ? [answer] : []), ...intro];
  const firstAsSplit = !opening.length && parts.length > 0;
  const rest = firstAsSplit ? parts.slice(1) : parts;
  const insuranceAt = rest.length >= 3 ? Math.ceil(rest.length / 2) : rest.length;

  // Every other section sits beside a photo while photos last (sides alternate); the others are centered bands.
  let next = 1;
  const plan = rest.map((p, i) => (i % 2 === 1 && next < inline.length ? { p, photo: inline[next], flip: next++ % 2 === 1 } : { p, photo: null, flip: false }));
  const one = (s: Section, n: number) => <Sections sections={[s]} settings={trustSettings} trackPage={page.slug} startIndex={n} />;
  const faqs = faqForSchema(faq);

  return (
    <SiteShell path={`/${page.slug}/`} ttrDesign={TTR_DESIGN}>
      <style dangerouslySetInnerHTML={{ __html: templateCss }} />
      <JsonLd data={breadcrumbSchema(crumbs(page, category).map((c) => ({ name: c.label, path: c.href ?? `/${page.slug}/` })))} />
      {post ? <JsonLd data={articleSchema(post)} /> : null}
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <Sections sections={[hero, ...(proofNoRating?.items.length ? [proofNoRating] : []), { _type: "trust" }]} settings={trustSettings} trackPage={page.slug} />

      {opening.length ? <SplitPart id="cs-open" blocks={opening} photo={inline[0]} flip={false} lead kicker="The short answer" /> : null}
      {firstAsSplit ? <SplitPart id={parts[0].id} title={parts[0].title} blocks={parts[0].blocks} photo={inline[0]} flip={false} lead /> : null}

      {plan.map(({ p, photo, flip }, i) => (
        <Fragment key={p.id}>
          {insuranceBand && i === insuranceAt ? one(insuranceBand, 3) : null}
          {photo ? <SplitPart id={p.id} title={p.title} blocks={p.blocks} photo={photo} flip={flip} /> : <Band part={p} paper={i % 2 === 0} />}
        </Fragment>
      ))}
      {insuranceBand && insuranceAt === rest.length ? one(insuranceBand, 3) : null}

      {services ? one({ ...services, anchor: undefined, background: "paper" }, 4) : null}
      {reviews ? one({ ...reviews, anchor: undefined }, 5) : null}
      {cities ? one(cities, 6) : null}
      {faq ? <FaqBand faq={faq} id="cfaq-h" /> : null}
      {help ? <div className="wdp-cpage-form">{one(help, 8)}</div> : null}
    </SiteShell>
  );
}
