import { Fragment } from "react";
import type { Category, ContentPage, Post } from "@/lib/types";
import { getPages, getSiteSettings } from "@/lib/content";
import { articleSchema, breadcrumbSchema, customSchemas, faqSchema } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";
import { CallIcon, CheckIcon, ClockIcon, Icon, PinIcon, ShieldIcon } from "@/components/ui/Icon";
import { JobPicture, TTR_DESIGN, areaHref, crumbs, faqForSchema, niceDate, photosFor, relatedServices, siteBlocks, splitBody, stripRich } from "@/components/pages/v2/shared";
import { directionA } from "./v2/direction-a.styles";

export { postAsPage } from "@/components/pages/v2/shared";

/*
 * TTR OS content pages, direction A "Rapid response" (TTR-3659, mark wdp-v2). Built for someone
 * with water on the floor right now:
 *
 *   dark photo hero with the 24/7 call button and the short answer, plus a "right now" card
 *   > trust row > "On this page" > the text in sections, beside a call card that stays in view (desktop)
 *   > the site's own job photos between sections > insurance help > reviews > FAQ
 *   > service areas > related services > the site's form > closing call band.
 *   Phones get a call bar fixed to the bottom of the screen.
 *
 * Used by new pages (contentPage), posts TTR OS makes, and the old site's posts once TTR OS sets
 * ttrDesign "v2" on them (an approved update, so the page switches when it is published).
 */
export async function ContentPageView({ page, post, category }: { page: ContentPage; post?: Post; category?: Category }) {
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);
  const blocks = siteBlocks(pages);
  const { answer, intro, parts, faq: ownFaq } = splitBody(page.body);
  const photos = photosFor(page.title);
  const related = relatedServices(blocks, page).slice(0, 4);
  const faq = ownFaq;
  // The site's own "before you even call" questions when the text has no FAQ of its own (shown, not marked up).
  const fallbackFaq = !faq && blocks.homeFaq ? blocks.homeFaq : null;
  const faqs = faqForSchema(faq);
  const date = niceDate(post?.date);
  const phone = settings.phone;
  const call = settings.phoneHref;
  // A job photo after the 2nd section, and every 3 sections after that.
  const photoAfter = (i: number) => (i === 1 ? photos.inline.slice(0, 3) : i > 1 && (i - 1) % 3 === 0 ? [photos.inline[((i - 1) / 3 + 2) % photos.inline.length]] : null);

  return (
    <SiteShell ttrDesign={TTR_DESIGN}>
      <JsonLd
        data={breadcrumbSchema(crumbs(page, category).map((c) => ({ name: c.label, path: c.href ?? `/${page.slug}/` })))}
      />
      {post ? <JsonLd data={articleSchema(post)} /> : null}
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <style dangerouslySetInnerHTML={{ __html: directionA }} />
      <div className="v2a">
        {/* Hero */}
        <section className="v2a-hero" aria-labelledby="v2a-title">
          <div className="v2a-hero__media">
            <JobPicture photo={photos.hero} sizes="(max-width: 640px) 160px, 100vw" hero preloadHero={false} className="v2a-hero__img" />
          </div>
          <div className="v2a-wrap v2a-hero__grid">
            <div className="v2a-hero__copy">
              <nav className="v2a-crumbs" aria-label="Breadcrumb">
                {crumbs(page, category).map((c, i) => (
                  <Fragment key={i}>
                    {i ? <span aria-hidden="true">/</span> : null}
                    {c.href ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}
                  </Fragment>
                ))}
              </nav>
              <p className="v2a-live">
                <span className="v2a-live__dot" aria-hidden="true" /> 24/7 emergency water damage help
              </p>
              <h1 id="v2a-title">{page.title}</h1>
              {page.intro ? <p className="v2a-hero__intro">{page.intro}</p> : null}
              <div className="v2a-hero__ctas">
                <a className="v2a-btn v2a-btn--call" href={call} data-track="click_to_call">
                  <CallIcon /> Call {phone}
                </a>
                {blocks.help ? (
                  <a className="v2a-btn v2a-btn--ghost" href="#v2a-form">
                    Tell us what happened
                  </a>
                ) : null}
              </div>
              <ul className="v2a-ticks">
                {blocks.ticks.map((t) => (
                  <li key={t}>
                    <CheckIcon /> {t}
                  </li>
                ))}
              </ul>
            </div>
            {answer ? (
              <aside className="v2a-answer" aria-label="The short answer">
                <p className="v2a-answer__label">The short answer</p>
                <div className="v2a-prose">
                  <PortableBody blocks={[answer]} />
                </div>
                <p className="v2a-answer__by">
                  Water Damage Pro, {settings.city}, {settings.region}
                  {date ? <> · Updated {date}</> : null}
                </p>
              </aside>
            ) : null}
          </div>
        </section>

        {/* Trust row */}
        <div className="v2a-trust">
          <div className="v2a-wrap v2a-trust__in">
            <span>
              <ClockIcon /> Open 24/7, every day
            </span>
            <span>
              <ShieldIcon /> {blocks.ticks[0] ?? "IICRC Certified"}
            </span>
            <span>
              <CheckIcon /> {blocks.ticks[2] ?? "Insurance Billed Directly"}
            </span>
            <span>
              <PinIcon /> Based in {settings.city}, {settings.region}
            </span>
          </div>
        </div>

        {/* Text + the call card that stays in view */}
        <div className="v2a-wrap v2a-main">
          <article className="v2a-article">
            {parts.length > 2 ? (
              <nav className="v2a-toc" aria-label="On this page">
                <p className="v2a-toc__label">On this page</p>
                <ol>
                  {parts.map((p) => (
                    <li key={p.id}>
                      <a href={`#${p.id}`}>{p.title}</a>
                    </li>
                  ))}
                  {faq ? (
                    <li>
                      <a href="#v2a-faq">{faq.title}</a>
                    </li>
                  ) : null}
                </ol>
              </nav>
            ) : null}
            {intro.length ? (
              <div className="v2a-prose v2a-intro">
                <PortableBody blocks={intro} />
              </div>
            ) : null}
            {parts.map((p, i) => {
              const pics = photoAfter(i);
              return (
                <Fragment key={p.id}>
                  <section className="v2a-part" aria-labelledby={p.id}>
                    <h2 id={p.id}>{p.title}</h2>
                    <div className="v2a-prose">
                      <PortableBody blocks={p.blocks} />
                    </div>
                  </section>
                  {pics && pics.length > 1 ? (
                    <figure className="v2a-jobs">
                      <div className="v2a-jobs__grid">
                        {pics.map((ph, k) => (
                          <div key={ph.key} className="v2a-jobs__item">
                            <JobPicture photo={ph} sizes={k ? "(max-width: 640px) calc(50vw - 25px), 260px" : "(max-width: 640px) calc(100vw - 40px), 500px"} />
                            <span>{ph.caption}</span>
                          </div>
                        ))}
                      </div>
                      <figcaption>From the Water Damage Pro team&apos;s own photos</figcaption>
                    </figure>
                  ) : pics ? (
                    <figure className="v2a-photo">
                      <JobPicture photo={pics[0]} sizes="(max-width: 800px) calc(100vw - 40px), 760px" />
                      <figcaption>{pics[0].caption}</figcaption>
                    </figure>
                  ) : null}
                  {i === Math.min(2, parts.length - 1) ? (
                    <aside className="v2a-inline-cta" aria-label="Call now">
                      <div>
                        <strong>Water still coming in?</strong>
                        <span>Call now. We&apos;ll walk you through the next steps while our team heads your way.</span>
                      </div>
                      <a className="v2a-btn v2a-btn--call" href={call} data-track="click_to_call">
                        <CallIcon /> {phone}
                      </a>
                    </aside>
                  ) : null}
                </Fragment>
              );
            })}
          </article>

          <aside className="v2a-side" aria-label="Call Water Damage Pro">
            <div className="v2a-callcard">
              <p className="v2a-callcard__live">
                <span className="v2a-live__dot" aria-hidden="true" /> Crews on call 24/7
              </p>
              <p className="v2a-callcard__h">Water in your home right now?</p>
              <a className="v2a-btn v2a-btn--call v2a-btn--block" href={call} data-track="click_to_call">
                <CallIcon /> {phone}
              </a>
              {blocks.homeFaq?.items[2] ? (
                <div className="v2a-callcard__now">
                  <p className="v2a-callcard__sub">{blocks.homeFaq.items[2].question}</p>
                  <p>{blocks.homeFaq.items[2].answer}</p>
                </div>
              ) : null}
              <ul className="v2a-callcard__list">
                {blocks.ticks.map((t) => (
                  <li key={t}>
                    <CheckIcon /> {t}
                  </li>
                ))}
              </ul>
            </div>
            {blocks.reviews?.items[0] ? (
              <figure className="v2a-sidequote">
                <p className="v2a-stars" aria-label="5 stars">
                  ★★★★★
                </p>
                <blockquote>{blocks.reviews.items[0].text}</blockquote>
                <figcaption>
                  {blocks.reviews.items[0].name}, {blocks.reviews.items[0].meta}
                </figcaption>
              </figure>
            ) : null}
          </aside>
        </div>

        {/* Insurance help */}
        {blocks.insurance ? (
          <section className="v2a-ins" aria-labelledby="v2a-ins-h">
            <div className="v2a-wrap v2a-ins__grid">
              <div className="v2a-ins__photo">
                <JobPicture photo={photosFor("insurance").hero} sizes="(max-width: 900px) 100vw, 520px" />
              </div>
              <div>
                <p className="v2a-kicker v2a-kicker--light">Insurance help</p>
                <h2 id="v2a-ins-h">{stripRich(blocks.insurance.heading)}</h2>
                <p className="v2a-ins__lead">{stripRich(blocks.insurance.lead)}</p>
                <ol className="v2a-ins__steps">
                  {blocks.insurance.steps.map((s) => (
                    <li key={s.label}>
                      <span>{s.label}</span>
                      <strong>{s.title}</strong>
                      <p>{s.text}</p>
                    </li>
                  ))}
                </ol>
                <p className="v2a-ins__carriers">
                  {blocks.insurance.carriersLabel} {blocks.insurance.carriers}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Reviews */}
        {blocks.reviews?.items.length ? (
          <section className="v2a-reviews" aria-labelledby="v2a-rev-h">
            <div className="v2a-wrap">
              <div className="v2a-head">
                <p className="v2a-kicker">{blocks.reviews.sub}</p>
                <h2 id="v2a-rev-h">What homeowners say</h2>
              </div>
              <div className="v2a-reviews__grid">
                {blocks.reviews.items.map((r) => (
                  <figure key={r.name} className="v2a-review">
                    <p className="v2a-stars" aria-label="5 stars">
                      ★★★★★
                    </p>
                    <blockquote>{r.text}</blockquote>
                    <figcaption>
                      <span className="v2a-review__i" aria-hidden="true">
                        {r.initial}
                      </span>
                      <span>
                        <strong>{r.name}</strong>
                        <small>{r.meta}</small>
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* FAQ */}
        {faq || fallbackFaq ? (
          <section className="v2a-faq" id="v2a-faq" aria-labelledby="v2a-faq-h">
            <div className="v2a-wrap v2a-narrow">
              <div className="v2a-head">
                <p className="v2a-kicker">Questions</p>
                <h2 id="v2a-faq-h">{faq ? faq.title : stripRich(fallbackFaq!.heading ?? "Questions")}</h2>
              </div>
              {faq?.before.length ? (
                <div className="v2a-prose">
                  <PortableBody blocks={faq.before} />
                </div>
              ) : null}
              <div className="v2a-faq__list">
                {faq
                  ? faq.items.map((it, i) => (
                      <details key={i} className="v2a-qa" open={i === 0}>
                        <summary>{it.q}</summary>
                        <div className="v2a-prose">
                          <PortableBody blocks={it.a} />
                        </div>
                      </details>
                    ))
                  : fallbackFaq!.items.map((it, i) => (
                      <details key={i} className="v2a-qa" open={i === 0}>
                        <summary>{it.question}</summary>
                        <div className="v2a-prose">
                          <p>{it.answer}</p>
                        </div>
                      </details>
                    ))}
              </div>
              {faq?.after.length ? (
                <div className="v2a-prose v2a-faq__after">
                  <PortableBody blocks={faq.after} />
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Service areas */}
        {blocks.areas ? (
          <section className="v2a-areas" aria-labelledby="v2a-areas-h">
            <div className="v2a-wrap v2a-areas__grid">
              <div>
                <p className="v2a-kicker">Service areas</p>
                <h2 id="v2a-areas-h">On call across VA, DC, MD and the WV Panhandle</h2>
                <p className="v2a-areas__lead">{stripRich(blocks.areas.lead ?? "").replace(/\s*Tap a city to see it on the map\.?/i, "")}</p>
                <a className="v2a-btn v2a-btn--call" href={call} data-track="click_to_call">
                  <CallIcon /> {phone}
                </a>
              </div>
              <div className="v2a-areas__groups">
                {blocks.areas.groups.map((g) => (
                  <div key={g.label}>
                    <p className="v2a-areas__label">{g.label}</p>
                    <ul>
                      {g.cities.map((c) => {
                        const href = areaHref(blocks, c);
                        return <li key={c}>{href ? <a href={href}>{c}</a> : <span>{c}</span>}</li>;
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Related services */}
        {related.length ? (
          <section className="v2a-related" aria-labelledby="v2a-rel-h">
            <div className="v2a-wrap">
              <div className="v2a-head">
                <p className="v2a-kicker">Related services</p>
                <h2 id="v2a-rel-h">{stripRich(blocks.services?.heading ?? "Our services")}</h2>
              </div>
              <ul className="v2a-related__grid">
                {related.map((s) => (
                  <li key={s.href}>
                    <a href={s.href}>
                      <span className="v2a-related__icon" aria-hidden="true">
                        <Icon name={s.icon} />
                      </span>
                      <strong>{s.title}</strong>
                      <span>{stripRich(s.text)}</span>
                      <em>Learn more</em>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* The site's form */}
        {blocks.help ? (
          <div id="v2a-form" className="v2a-form">
            <Sections sections={[blocks.help]} settings={settings} trackPage={page.slug} startIndex={7} />
          </div>
        ) : null}

        {/* Phones: call bar fixed to the bottom of the screen */}
        <div className="v2a-mbar">
          <a href={call} data-track="click_to_call">
            <CallIcon /> Call 24/7: {phone}
          </a>
        </div>
      </div>
    </SiteShell>
  );
}
