import { Fragment } from "react";
import type { Category, ContentPage, Post } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { articleSchema, breadcrumbSchema, customSchemas, faqSchema } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";
import { CallIcon, CheckIcon, ClockIcon, PinIcon, ShieldIcon } from "@/components/ui/Icon";
import { JobPicture, PHOTOS, TTR_DESIGN, areaHref, crumbs, faqForSchema, niceDate, photosFor, relatedServices, siteBlocks, splitBody, stripRich, type JobPhoto } from "@/components/pages/v2/shared";
import { directionB } from "./v2/direction-b.styles";

export { postAsPage } from "@/components/pages/v2/shared";

/*
 * TTR OS content pages, direction B "Field guide" (TTR-3659, mark wdp-v2). A calm, photo-led
 * reading page, like the Diamond Dental and Beverly Hills content pages, in Water Damage Pro's colors:
 *
 *   navy title band with the byline and the call button > a large job photo > trust strip
 *   > "In short" card with key facts > numbered sections in one reading column, with the site's
 *   own job photos and a call card between them > insurance help > reviews > FAQ > service areas
 *   > related services (photo cards) > the site's form. Phones get a call bar fixed to the bottom.
 *
 * Used by new pages (contentPage), posts TTR OS makes, and the old site's posts once TTR OS sets
 * ttrDesign "v2" on them (an approved update, so the page switches when it is published).
 */

/** A photo for each of the site's service pages (the related service cards). */
const SERVICE_PHOTO: Record<string, JobPhoto> = {
  "/water-damage-restoration/": PHOTOS.extract,
  "/water-extraction/": PHOTOS.hardwood,
  "/fire-damage-restoration/": PHOTOS.hallway,
  "/storm-damage-restoration/": PHOTOS.storm,
  "/commercial-water-damage/": PHOTOS.cubicles,
};

export async function ContentPageView({ page, post, category }: { page: ContentPage; post?: Post; category?: Category }) {
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);
  const blocks = siteBlocks(pages);
  const { answer, intro, parts, faq } = splitBody(page.body);
  const photos = photosFor(page.title);
  const related = relatedServices(blocks, page).slice(0, 3);
  const fallbackFaq = !faq && blocks.homeFaq ? blocks.homeFaq : null;
  const faqs = faqForSchema(faq);
  const date = niceDate(post?.date);
  const phone = settings.phone;
  const call = settings.phoneHref;
  const trail = crumbs(page, category);
  // Photos after the 2nd section and every 3 sections after that; the call card after the 3rd (or the last).
  const photoAt = (i: number) => (i === 1 ? photos.inline[0] : i > 1 && (i - 1) % 3 === 0 ? photos.inline[((i - 1) / 3) % photos.inline.length] : null);
  const ctaAt = Math.min(2, parts.length - 1);

  return (
    <SiteShell ttrDesign={TTR_DESIGN}>
      <JsonLd data={breadcrumbSchema(trail.map((c) => ({ name: c.label, path: c.href ?? `/${page.slug}/` })))} />
      {post ? <JsonLd data={articleSchema(post)} /> : null}
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <style dangerouslySetInnerHTML={{ __html: directionB }} />
      <div className="v2b">
        {/* Title band */}
        <section className="v2b-top" aria-labelledby="v2b-title">
          <div className="v2b-wrap v2b-top__in">
            <nav className="v2b-crumbs" aria-label="Breadcrumb">
              {trail.map((c, i) => (
                <Fragment key={i}>
                  {i ? <span aria-hidden="true">›</span> : null}
                  {c.href ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}
                </Fragment>
              ))}
            </nav>
            <h1 id="v2b-title">{page.title}</h1>
            {page.intro ? <p className="v2b-top__intro">{page.intro}</p> : null}
            <div className="v2b-by">
              {/* eslint-disable-next-line @next/next/no-img-element -- the site's logo file, as in the header */}
              <img src={settings.logo.src} alt="" width={36} height={35} decoding="async" />
              <span>
                <strong>Water Damage Pro team</strong>
                <small>
                  {settings.city}, {settings.region}
                  {date ? <> · Updated {date}</> : null}
                </small>
              </span>
            </div>
            <div className="v2b-ctas">
              <a className="v2b-btn v2b-btn--call" href={call} data-track="click_to_call">
                <CallIcon /> Call 24/7: {phone}
              </a>
              {blocks.help ? (
                <a className="v2b-btn v2b-btn--light" href="#v2b-form">
                  Request help online
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <div className="v2b-wrap v2b-heroimg">
          <figure>
            <JobPicture photo={photos.hero} sizes="(max-width: 1160px) calc(100vw - 40px), 1120px" hero />
            <figcaption>{photos.hero.caption}</figcaption>
          </figure>
        </div>

        {/* Trust strip */}
        <ul className="v2b-wrap v2b-trust" aria-label="Why Water Damage Pro">
          <li>
            <ClockIcon /> Open 24/7
          </li>
          {blocks.ticks.map((t, i) => (
            <li key={t}>
              {i === 0 ? <ShieldIcon /> : <CheckIcon />} {t}
            </li>
          ))}
          <li>
            <PinIcon /> Based in {settings.city}, {settings.region}
          </li>
        </ul>

        <div className="v2b-wrap v2b-read">
          {/* In short */}
          {answer ? (
            <aside className="v2b-short" aria-label="In short">
              <p className="v2b-label">In short</p>
              <div className="v2b-short__text">
                <PortableBody blocks={[answer]} />
              </div>
              <dl className="v2b-facts">
                <div>
                  <dt>Help</dt>
                  <dd>24/7, every day</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={call} data-track="click_to_call">
                      {phone}
                    </a>
                  </dd>
                </div>
                {blocks.ticks[2] ? (
                  <div>
                    <dt>Insurance</dt>
                    <dd>{blocks.ticks[2]}</dd>
                  </div>
                ) : null}
                {blocks.areas ? (
                  <div>
                    <dt>Areas</dt>
                    <dd>{blocks.areas.groups.map((g) => g.label).join(" · ")}</dd>
                  </div>
                ) : null}
              </dl>
            </aside>
          ) : null}

          {parts.length > 2 ? (
            <nav className="v2b-toc" aria-label="In this guide">
              <p className="v2b-label">In this guide</p>
              <ol>
                {parts.map((p) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`}>{p.title}</a>
                  </li>
                ))}
                {faq ? (
                  <li>
                    <a href="#v2b-faq">{faq.title}</a>
                  </li>
                ) : null}
              </ol>
            </nav>
          ) : null}

          {intro.length ? (
            <div className="v2b-prose">
              <PortableBody blocks={intro} />
            </div>
          ) : null}

          {parts.map((p, i) => {
            const ph = photoAt(i);
            return (
              <Fragment key={p.id}>
                <section className="v2b-part" aria-labelledby={p.id}>
                  <p className="v2b-part__n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 id={p.id}>{p.title}</h2>
                  <div className="v2b-prose">
                    <PortableBody blocks={p.blocks} />
                  </div>
                </section>
                {ph ? (
                  <figure className="v2b-photo">
                    <JobPicture photo={ph} sizes="(max-width: 800px) calc(100vw - 40px), 760px" />
                    <figcaption>{ph.caption}</figcaption>
                  </figure>
                ) : null}
                {i === ctaAt ? (
                  <aside className="v2b-cta" aria-label="Call now">
                    <div className="v2b-cta__photo">
                      <JobPicture photo={PHOTOS.arrival} sizes="(max-width: 640px) 100vw, 220px" />
                    </div>
                    <div className="v2b-cta__body">
                      <p className="v2b-cta__h">Water still coming in?</p>
                      <p>Call now. We&apos;ll walk you through the next steps while our team heads your way.</p>
                      <a className="v2b-btn v2b-btn--call" href={call} data-track="click_to_call">
                        <CallIcon /> {phone}
                      </a>
                    </div>
                  </aside>
                ) : null}
              </Fragment>
            );
          })}
        </div>

        {/* Insurance help */}
        {blocks.insurance ? (
          <section className="v2b-ins" aria-labelledby="v2b-ins-h">
            <div className="v2b-wrap v2b-ins__card">
              <div className="v2b-ins__photo">
                <JobPicture photo={PHOTOS.claim} sizes="(max-width: 960px) 100vw, 520px" />
              </div>
              <div className="v2b-ins__body">
                <p className="v2b-label">Insurance help</p>
                <h2 id="v2b-ins-h">{stripRich(blocks.insurance.heading)}</h2>
                <p className="v2b-ins__lead">{stripRich(blocks.insurance.lead)}</p>
                <ol>
                  {blocks.insurance.steps.map((s, i) => (
                    <li key={s.label}>
                      <span aria-hidden="true">{i + 1}</span>
                      <div>
                        <strong>{s.title}</strong>
                        <p>{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="v2b-ins__carriers">
                  {blocks.insurance.carriersLabel} {blocks.insurance.carriers}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Reviews */}
        {blocks.reviews?.items.length ? (
          <section className="v2b-reviews" aria-labelledby="v2b-rev-h">
            <div className="v2b-wrap">
              <div className="v2b-reviews__head">
                <div>
                  <p className="v2b-label">Reviews</p>
                  <h2 id="v2b-rev-h">{blocks.reviews.heading}</h2>
                </div>
                <p className="v2b-reviews__score">
                  <strong>{blocks.reviews.rating}</strong>
                  <span>
                    <span className="v2b-stars" aria-hidden="true">
                      ★★★★★
                    </span>
                    {blocks.reviews.sub}
                  </span>
                </p>
              </div>
              <div className="v2b-reviews__grid">
                {blocks.reviews.items.map((r) => (
                  <figure key={r.name}>
                    <span className="v2b-stars" aria-label="5 stars">
                      ★★★★★
                    </span>
                    <blockquote>{r.text}</blockquote>
                    <figcaption>
                      <strong>{r.name}</strong> · {r.meta}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* FAQ */}
        {faq || fallbackFaq ? (
          <section className="v2b-faq" id="v2b-faq" aria-labelledby="v2b-faq-h">
            <div className="v2b-wrap v2b-faq__in">
              <div>
                <p className="v2b-label">FAQ</p>
                <h2 id="v2b-faq-h">{faq ? faq.title : stripRich(fallbackFaq!.heading ?? "Questions")}</h2>
                <p className="v2b-faq__call">
                  Still unsure? Call{" "}
                  <a href={call} data-track="click_to_call">
                    {phone}
                  </a>
                  , day or night.
                </p>
              </div>
              <div>
                {faq?.before.length ? (
                  <div className="v2b-prose">
                    <PortableBody blocks={faq.before} />
                  </div>
                ) : null}
                <div className="v2b-faq__list">
                  {faq
                    ? faq.items.map((it, i) => (
                        <details key={i} open={i === 0}>
                          <summary>{it.q}</summary>
                          <div className="v2b-prose">
                            <PortableBody blocks={it.a} />
                          </div>
                        </details>
                      ))
                    : fallbackFaq!.items.map((it, i) => (
                        <details key={i} open={i === 0}>
                          <summary>{it.question}</summary>
                          <div className="v2b-prose">
                            <p>{it.answer}</p>
                          </div>
                        </details>
                      ))}
                </div>
                {faq?.after.length ? (
                  <div className="v2b-prose v2b-faq__after">
                    <PortableBody blocks={faq.after} />
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* Service areas */}
        {blocks.areas ? (
          <section className="v2b-areas" aria-labelledby="v2b-areas-h">
            <div className="v2b-wrap v2b-areas__in">
              <div className="v2b-areas__photo">
                <JobPicture photo={PHOTOS.team} sizes="(max-width: 960px) 100vw, 420px" />
              </div>
              <div>
                <p className="v2b-label">Service areas</p>
                <h2 id="v2b-areas-h">Local to Northern Virginia, DC and Maryland</h2>
                <p className="v2b-areas__lead">{stripRich(blocks.areas.lead ?? "").replace(/\s*Tap a city to see it on the map\.?/i, "")}</p>
                <div className="v2b-areas__cols">
                  {blocks.areas.groups.map((g) => (
                    <div key={g.label}>
                      <p className="v2b-areas__label">{g.label}</p>
                      <ul>
                        {g.cities.map((c) => {
                          const href = areaHref(blocks, c);
                          return (
                            <li key={c}>
                              <PinIcon /> {href ? <a href={href}>{c}</a> : c}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Related services */}
        {related.length ? (
          <section className="v2b-related" aria-labelledby="v2b-rel-h">
            <div className="v2b-wrap">
              <p className="v2b-label">Related services</p>
              <h2 id="v2b-rel-h">{stripRich(blocks.services?.heading ?? "Our services")}</h2>
              <ul className="v2b-related__grid">
                {related.map((s) => {
                  const ph = SERVICE_PHOTO[s.href!] ?? PHOTOS.extract;
                  return (
                    <li key={s.href}>
                      <a href={s.href}>
                        <JobPicture photo={ph} sizes="(max-width: 640px) calc(100vw - 40px), 360px" />
                        <span className="v2b-related__body">
                          <strong>{s.title}</strong>
                          <span>{stripRich(s.text)}</span>
                          <em>Learn more →</em>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}

        {/* The site's form */}
        {blocks.help ? (
          <div id="v2b-form" className="v2b-form">
            <Sections sections={[blocks.help]} settings={settings} trackPage={page.slug} startIndex={7} />
          </div>
        ) : null}

        <div className="v2b-mbar">
          <a href={call} data-track="click_to_call">
            <CallIcon /> Call 24/7: {phone}
          </a>
        </div>
      </div>
    </SiteShell>
  );
}
