import { REMOVED_CONTACTS } from "@/lib/data/site";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type {
  AdditionSection,
  BenefitsSection,
  Button,
  CapacitySection,
  CausesSection,
  CitiesSection,
  ContactMethodsSection,
  CoverageSection,
  FaqSection,
  HelpSection,
  HomeHeroSection,
  InsuranceSection,
  MapSection,
  PageHeroSection,
  ProjectsSection,
  ProofSection,
  ReviewsSection,
  Section,
  ServicesSection,
  SiteSettings,
  SplitSection,
  StatsSection,
  StepsSection,
} from "@/lib/types";
import { Rich } from "@/components/ui/Rich";
import { Photo } from "@/components/ui/Photo";
import { PortableBody } from "@/components/ui/PortableBody";
import { CallIcon, CheckIcon, Icon, LockIcon, PinIcon, XIcon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { HeroSlides } from "@/components/sections/HeroSlides";
import { mapEmbedUrl } from "@/lib/maps";
import { statement } from "@/lib/text";
import { getWidgetReviews } from "@/lib/reviews";
import { photo } from "@/lib/photos";
import { photoKeysFor, photosFor } from "@/lib/sectionPhotos";

/*
 * The page sections, each a CMS section type (lib/types.ts), drawn by the design system
 * (app/styles/design.css). Behavior (slideshow, FAQ, reveal, header) is in
 * components/layout/SiteScripts.tsx.
 */

type Ctx = { index: number; settings: SiteSettings; trackPage: string };

const paper = (s: { background?: "paper" }): CSSProperties | undefined => (s.background === "paper" ? { background: "var(--wdp-paper)" } : undefined);

/** A CMS button. Call links are the emergency cue (red); `variant` "outline" is the light-background pill. */
function Btn({ b, style, variant }: { b: Button; style?: CSSProperties; variant?: "outline" }) {
  const call = b.href.startsWith("tel:");
  const look = variant === "outline" ? "wdp-btn--outline" : b.style === "ghost" ? "wdp-btn--ghost" : call ? "wdp-btn--call" : "wdp-btn--primary";
  const cls = ["wdp-btn", look, b.pulse ? "wdp-pulse" : ""].filter(Boolean).join(" ");
  return (
    <a className={cls} href={b.href} style={style} data-track={call ? "click_to_call" : undefined}>
      {b.phoneIcon ? <CallIcon /> : null}
      {b.label}
    </a>
  );
}

function Head({ s, id }: { s: { kicker?: string; heading?: string; intro?: string; headingHidden?: boolean }; id: string }) {
  if (s.headingHidden)
    return (
      <h2 className="wdp-sr-only" id={id}>
        <Rich text={s.heading} />
      </h2>
    );
  return (
    <div className="wdp-section-head">
      {s.kicker ? <p className="wdp-kicker">{s.kicker}</p> : null}
      {s.heading ? (
        <h2 id={id} className={statement(s.heading)}>
          <Rich text={s.heading} />
        </h2>
      ) : null}
      {s.intro ? (
        <p>
          <Rich text={s.intro} />
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Heroes ---------- */

/** Design only: the water line at the bottom of the photo heroes (two identical periods, so it can glide). */
const Wave = () => (
  <svg className="wdp-wave" viewBox="0 0 2880 90" preserveAspectRatio="none" aria-hidden="true" data-design="wave" focusable="false">
    <path d="M0 45 C180 5 540 5 720 45 C900 85 1260 85 1440 45 C1620 5 1980 5 2160 45 C2340 85 2700 85 2880 45 V90 H0 Z" />
  </svg>
);

function HomeHero({ s }: { s: HomeHeroSection }) {
  return (
    <section className="wdp-hero" aria-label={s.ariaLabel}>
      <HeroSlides slides={s.slides} />
      <div className="wdp-hero__scrim" />
      <div className="wdp-container wdp-container--wide wdp-hero__inner">
        <div className="wdp-hero__content">
          <p className="wdp-hero__eyebrow">{s.eyebrow}</p>
          <h1 className="wdp-hero__title">
            <Rich text={s.heading} />
          </h1>
          <p className="wdp-hero__lead">
            <Rich text={s.lead} />
          </p>
          <div className="wdp-hero__cta">
            {s.buttons.map((b, i) => (
              <Btn key={i} b={b} />
            ))}
          </div>
        </div>
        <aside className="wdp-hero__cards" aria-label={s.cardsLabel}>
          {s.cards.map((c, i) => (
            <div key={i} className={c.accent ? "wdp-stat wdp-stat--accent" : "wdp-stat"}>
              <div className="wdp-stat__big">
                {c.google ? <span className="g">G</span> : null}
                {c.big}
                {c.stars ? (
                  <span className="stars" aria-hidden="true">
                    ★★★★★
                  </span>
                ) : null}
              </div>
              <div className="wdp-stat__sub">{c.sub}</div>
            </div>
          ))}
        </aside>
      </div>
      {s.slides.length > 1 ? (
        <div className="wdp-hero__dots" role="tablist" aria-label="Choose hero image">
          {s.slides.map((sl, i) => (
            <button key={i} type="button" className="wdp-hero__dot" role="tab" aria-label={sl.label} aria-current={i === 0 ? "true" : "false"} />
          ))}
        </div>
      ) : null}
      <Wave />
    </section>
  );
}

function PageHero({ s, ctx }: { s: PageHeroSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h1`;
  const cls = ["wdp-phero", s.variant !== "default" ? `wdp-phero--${s.variant}` : ""].filter(Boolean).join(" ");
  const crumbs: ReactNode[] = [];
  s.breadcrumb.forEach((c, i) => {
    if (i) crumbs.push(" › ");
    crumbs.push(
      c.href ? (
        <a key={i} href={c.href}>
          {c.label}
        </a>
      ) : (
        <span key={i} aria-current="page">
          {c.label}
        </span>
      ),
    );
  });
  return (
    <section className={cls} aria-labelledby={id}>
      {s.image && s.variant !== "contact" ? (
        <div className="wdp-phero__img" aria-hidden="true">
          <Photo img={s.image} sizes="100vw" hero />
        </div>
      ) : null}
      <div className="wdp-phero__scrim" />
      <div className="wdp-container wdp-phero__in">
        <nav className="wdp-breadcrumb" aria-label="Breadcrumb">
          {crumbs}
        </nav>
        <h1 id={id}>
          <Rich text={s.heading} />
        </h1>
        <p className="wdp-phero__sub">
          <Rich text={s.sub} />
        </p>
        <div className="wdp-phero__cta">
          {s.buttons.map((b, i) => (
            <Btn key={i} b={b} />
          ))}
        </div>
        {s.ticks.length ? (
          <div className="wdp-phero__ticks">
            {s.ticks.map((t, i) => (
              <span key={i}>
                <CheckIcon /> {t}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {s.image && s.variant !== "contact" ? <Wave /> : null}
    </section>
  );
}

/* ---------- Strips ---------- */

function Proof({ s }: { s: ProofSection }) {
  return (
    <section className="wdp-proof" aria-label={s.ariaLabel}>
      <div className="wdp-container wdp-proof__row">
        {s.items.map((it, i) => (
          <div key={i} className="wdp-proof__item">
            <div className="wdp-proof__num">
              {it.mark === "check" ? <span className="accent">✓</span> : it.mark === "star" ? <span className="star">★</span> : null}
              {it.value}
            </div>
            <div className="wdp-proof__lab">{it.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Benefits({ s }: { s: BenefitsSection }) {
  const pics = photosFor(
    s.items.map((it) => it.title),
    "(max-width:760px) 78vw, (max-width:1000px) 33vw, 250px",
    ["night-van"],
  );
  return (
    <section className="wdp-benefits" aria-label={s.ariaLabel}>
      <div className="wdp-container wdp-benefits__grid">
        {s.items.map((it, i) => (
          <div key={i} className="wdp-benefit">
            <div className="wdp-benefit__pic" aria-hidden="true">
              {/* Speed: put in once the page has loaded, like the service cards' photos (the box is square by CSS). */}
              <noscript data-later="">
                <Photo img={pics[i]} sizes="250px" />
              </noscript>
              <span className="wdp-benefit__ico">
                <Icon name={it.icon} />
              </span>
            </div>
            <div className="wdp-benefit__body">
              {/* Level 2 for assistive tech: the strip sits right under the page's h1. Kept as h3 so it looks the same. */}
              <h3 aria-level={2}>{it.title}</h3>
              <p>{it.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stats({ s }: { s: StatsSection }) {
  return (
    <section className="wdp-abstats" aria-label={s.ariaLabel}>
      <div className="wdp-container wdp-abstats__grid">
        {s.items.map((it, i) => (
          <div key={i} className="wdp-abstat">
            <b>
              {it.mark === "accent" ? <span className="accent">{it.value}</span> : null}
              {it.mark === "star" ? (
                <>
                  <span className="star">★</span>
                  {it.value}
                </>
              ) : null}
              {!it.mark ? it.value : null}
            </b>
            <span>{it.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Form ---------- */

function Help({ s, ctx }: { s: HelpSection; ctx: Ctx }) {
  return (
    <section className="wdp-help" id={s.anchor ?? "help"} aria-labelledby="wdp-help-heading">
      {/* The crew arriving at night: "we respond fast, day or night". */}
      <div className="wdp-help__media" aria-hidden="true">
        <Photo img={photo("night-van", { sizes: "(max-width:900px) 100vw, 60vw" })} sizes="60vw" />
      </div>
      <div className="wdp-container wdp-help__grid">
        <div>
          {s.kicker ? <p className="wdp-kicker">{s.kicker}</p> : null}
          <h2 id="wdp-help-heading" className={statement(s.heading)}>
            <Rich text={s.heading} />
          </h2>
          {s.lead ? (
            <p className="wdp-help__lead">
              <Rich text={s.lead} />
            </p>
          ) : null}
          <ul className="wdp-help__ticks">
            {s.ticks.map((t, i) => (
              <li key={i}>
                <CheckIcon /> {t}
              </li>
            ))}
          </ul>
        </div>
        <LeadForm form={s.form} businessName={ctx.settings.name} phone={ctx.settings.phone} phoneHref={ctx.settings.phoneHref} trackPage={ctx.trackPage} lockIcon={<LockIcon />} />
      </div>
    </section>
  );
}

/* ---------- Grids ---------- */

function Services({ s, ctx }: { s: ServicesSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  // A "why choose us" list (no links, e.g. About) is a checklist; services are stacked photo cards.
  if (!s.items.some((it) => it.href) && /why|trust|choose/i.test(`${s.kicker ?? ""} ${s.heading ?? ""}`)) return <Why s={s} id={id} />;
  const pics = photosFor(
    s.items.map((it) => it.title),
    "(max-width:767px) 200vw, (max-width:1300px) 100vw, 1240px",
  );
  return (
    <section className="wdp-services wdp-section" id={s.anchor} aria-labelledby={id}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        {/* Each service is a photo card; the cards stick one below the other as you scroll, so each slides over the last. */}
        <ol className="wdp-stack" style={{ "--n": s.items.length } as CSSProperties}>
          {s.items.map((it, i) => (
            <li key={i} className="wdp-stack__item" style={{ "--i": i } as CSSProperties}>
              <article className="wdp-card">
                {/* Speed: the photo is put in once the page has loaded (components/layout/SiteScripts.tsx), so these big
                    photos below the first screen never compete with it; the card's height is set by CSS, so nothing moves.
                    Without JavaScript the browser shows the <noscript> copy. */}
                <noscript data-later="">
                  <Photo img={pics[i]} sizes="(max-width:767px) 200vw, (max-width:1300px) 100vw, 1240px" />
                </noscript>
                <div className="wdp-card__in">
                  <div className="wdp-card__title">
                    <span className="wdp-card__bar" aria-hidden="true" />
                    <span className="wdp-card__n" aria-hidden="true" data-design="number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3>{it.title}</h3>
                  </div>
                  <div className="wdp-card__box">
                    <p>
                      <Rich text={it.text} />
                    </p>
                    {it.more ? (
                      <span className="wdp-card__more" aria-hidden="true">
                        {it.more}
                      </span>
                    ) : null}
                  </div>
                </div>
                {it.href ? (
                  <a className="wdp-card__link" href={it.href}>
                    <span>{it.linkLabel ?? it.title}</span>
                  </a>
                ) : null}
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** "Why choose us": the reasons as a checklist that ticks as you read it, with a ring counting them. */
function Why({ s, id }: { s: ServicesSection; id: string }) {
  const n = s.items.length;
  return (
    <section className="wdp-why wdp-section" id={s.anchor} aria-labelledby={id}>
      <div className="wdp-container wdp-why__grid">
        <div className="wdp-why__side">
          <Head s={s} id={id} />
          <div className="wdp-why__ring" aria-hidden="true" data-design="ring" style={{ "--n": n } as CSSProperties}>
            <svg viewBox="0 0 120 120" focusable="false">
              <circle cx="60" cy="60" r="54" />
              <circle className="wdp-why__arc" cx="60" cy="60" r="54" pathLength={100} />
            </svg>
            <span>
              <b className="wdp-why__count">{String(n).padStart(2, "0")}</b>/{String(n).padStart(2, "0")}
            </span>
          </div>
        </div>
        <div className="wdp-why__list">
          {s.items.map((it, i) => (
            <article key={i} className="wdp-why__item" data-i={i}>
              <span className="wdp-why__tick" aria-hidden="true">
                <CheckIcon />
              </span>
              <div>
                <h3>{it.title}</h3>
                <p>
                  <Rich text={it.text} />
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Projects({ s, ctx }: { s: ProjectsSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-projects wdp-section" id={s.anchor} aria-labelledby={id}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        {/* Wide screens: panels that open on hover or focus (the open one shows its story). Phones: a swipe rail. */}
        <div className="wdp-panels">
          {s.items.map((it, i) => (
            <article key={i} className="wdp-project" data-active={i === 0 ? "true" : "false"} tabIndex={0}>
              <div className="wdp-project__img">
                <Photo img={it.image} sizes="(max-width:900px) 86vw, 60vw" />
                <div className="wdp-project__glass">
                  <span className="wdp-project__badge">{it.badge}</span>
                </div>
              </div>
              <span className="wdp-project__tab" aria-hidden="true" data-design="tab">
                <b>{String(i + 1).padStart(2, "0")}</b>
                {it.title}
              </span>
              <div className="wdp-project__body">
                <h3>{it.title}</h3>
                <p>{it.text}</p>
                <div className="wdp-project__meta">
                  {it.meta.map((m, j) => (
                    <span key={j}>{m}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        {s.button ? (
          <div className="wdp-center">
            <Btn b={s.button} variant="outline" />
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Causes({ s, ctx }: { s: CausesSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-section" id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        <div className="wdp-causes">
          {s.items.map((it, i) => (
            <div key={i} className="wdp-cause">
              <span className="wdp-cause__ico" aria-hidden="true">
                <Icon name={it.icon} />
              </span>
              <b>{it.title}</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps({ s, ctx }: { s: StepsSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  const keys = photoKeysFor(s.items.map((it) => it.title));
  const pics = keys.map((k) => photo(k, { sizes: "(max-width:900px) 100vw, 44vw" }));
  return (
    <section className="wdp-section wdp-process" id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        {/* The steps as a numbered timeline; each step's photo shows beside it (wide screens) or with it (phones). */}
        <div className="wdp-flow wdp-flow--steps">
          <div className="wdp-flow__list wdp-steps">
            {s.items.map((it, i) => (
              <div key={i} className="wdp-step" data-i={i}>
                <div className="wdp-step__thumb" aria-hidden="true">
                  <Photo img={photo(keys[i], { sizes: "84px" })} sizes="84px" />
                </div>
                <div className="wdp-step__n">{i + 1}</div>
                <div className="wdp-step__body">
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="wdp-flow__stage" aria-hidden="true">
            {pics.map((p, i) => (
              <div key={i} className="wdp-flow__pic" data-i={i} data-active={i === 0 ? "true" : "false"}>
                <Photo img={p} sizes="44vw" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactMethods({ s, ctx }: { s: ContactMethodsSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-section" id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        <div className="wdp-cmethods">
          {s.items.filter((it) => !REMOVED_CONTACTS.some((x) => `${it.href ?? ""} ${it.value}`.toLowerCase().includes(x))).map((it, i) => (
            <div key={i} className="wdp-cmethod">
              <span className="wdp-cmethod__ico" aria-hidden="true">
                <Icon name={it.icon} />
              </span>
              <h3>{it.title}</h3>
              {it.href ? (
                <a href={it.href} data-track={it.href.startsWith("tel:") ? "click_to_call" : undefined}>
                  {it.value}
                </a>
              ) : (
                <p>{it.value}</p>
              )}
              <small>{it.note}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Coverage({ s, ctx }: { s: CoverageSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-section" id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        <div className="wdp-cover2">
          {s.cards.map((c, i) => (
            <div key={i} className={`wdp-cover2__card wdp-cover2__card--${c.tone}`}>
              <div className="wdp-cover2__head">
                <span className="wdp-cover2__ico" aria-hidden="true">
                  {c.tone === "yes" ? <CheckIcon /> : <XIcon />}
                </span>
                <h3>{c.title}</h3>
              </div>
              <ul className="wdp-cover2__list">
                {c.items.map((t, j) => (
                  <li key={j}>
                    {c.tone === "yes" ? <CheckIcon /> : <XIcon />} {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {s.note ? (
          <p className="wdp-cover2__note">
            <Rich text={s.note} />
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* ---------- Bands ---------- */

function Insurance({ s, ctx }: { s: InsuranceSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-insurance" id={s.anchor} aria-labelledby={id}>
      <div className="wdp-container wdp-insurance__in">
        {/* Going over the claim with the homeowner: "we work with all insurance companies". */}
        <div className="wdp-insurance__media">
          <Photo img={photo("consult", { sizes: "(max-width:900px) 100vw, 40vw" })} sizes="40vw" />
        </div>
        <h2 id={id} className={statement(s.heading)}>
          <Rich text={s.heading} />
        </h2>
        <p className="wdp-insurance__lead">
          <Rich text={s.lead} />
        </p>
        <div className="wdp-insurance__steps">
          {s.steps.map((st, i) => (
            <div key={i} className="wdp-istep">
              <p className="wdp-istep__n">{st.label}</p>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </div>
          ))}
        </div>
        <p className="wdp-insurance__carriers">
          <strong>{s.carriersLabel}</strong> {s.carriers}
        </p>
      </div>
    </section>
  );
}

const reviewDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
};
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const GoogleG = () => (
  <svg className="wdp-rev__g" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
  </svg>
);

/**
 * Reviews: the business's real Google reviews (GoHighLevel Reputation, Site settings → reviewsWidget), read on
 * the server (lib/reviews.ts) and shown in the site's design: the rating, the summary, the five-star reviews as a
 * swipe rail with arrows. If that read fails, the widget itself is shown in a white panel; without the setting,
 * the reviews typed into this section.
 */
async function Reviews({ s, ctx }: { s: ReviewsSection; ctx: Ctx }) {
  const widget = ctx.settings.reviewsWidget;
  const data = await getWidgetReviews(widget);
  const railId = `s${ctx.index}-rail`;
  return (
    <section className="wdp-reviews wdp-section" id={s.anchor ?? "reviews"} aria-labelledby="wdp-reviews-heading">
      <div className="wdp-container">
        {data ? (
          <>
            <div className="wdp-reviews__top">
              <div className="wdp-reviews__intro">
                <h2 className="wdp-kicker" id="wdp-reviews-heading">
                  {s.heading}
                </h2>
                {data.title ? <p className="wdp-reviews__title">{data.title}</p> : null}
                <div className="wdp-reviews__score">
                  <span className="wdp-reviews__big">{data.rating.toFixed(1)}</span>
                  <span>
                    <span className="wdp-reviews__stars" role="img" aria-label={`${data.rating.toFixed(1)} out of 5 stars`}>
                      ★★★★★
                    </span>
                    <span className="wdp-reviews__sub">
                      <GoogleG /> {data.basedOn} {data.total} {data.reviewsWord}
                    </span>
                  </span>
                </div>
              </div>
              <div className="wdp-reviews__aside">
                {data.summary ? (
                  <div className="wdp-reviews__summary">
                    {data.summaryLabel ? (
                      <p className="wdp-reviews__summary-label">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" />
                        </svg>
                        {data.summaryLabel}
                      </p>
                    ) : null}
                    <p>{data.summary}</p>
                  </div>
                ) : null}
                {data.writeLabel && data.writeLink ? (
                  <a className="wdp-btn wdp-btn--primary wdp-reviews__write" href={data.writeLink} target="_blank" rel="noopener">
                    {data.writeLabel}
                  </a>
                ) : null}
              </div>
            </div>
            <div className="wdp-revnav" data-for={railId}>
              <button type="button" className="wdp-revnav__btn" data-dir="-1" aria-controls={railId} aria-label="Previous reviews" disabled>
                ←
              </button>
              <button type="button" className="wdp-revnav__btn" data-dir="1" aria-controls={railId} aria-label="Next reviews">
                →
              </button>
            </div>
            <div className="wdp-revrail" id={railId} role="region" aria-label={`${s.heading}: ${data.items.length}`}>
              {data.items.map((r) => (
                <article key={r.id} className="wdp-rev">
                  <div className="wdp-rev__top">
                    <span className="wdp-rev__stars" role="img" aria-label="5 out of 5 stars">
                      ★★★★★
                    </span>
                    {reviewDate(r.date) ? <time dateTime={r.date}>{reviewDate(r.date)}</time> : null}
                  </div>
                  <p className="wdp-rev__text">{r.text}</p>
                  <button type="button" className="wdp-rev__more" aria-expanded="false" data-more={data.moreLabel} data-less={data.lessLabel} hidden>
                    {data.moreLabel}
                  </button>
                  <div className="wdp-rev__who">
                    <span className="wdp-rev__av" aria-hidden="true">
                      {initials(r.name)}
                    </span>
                    <b>{r.name}</b>
                    <GoogleG />
                  </div>
                </article>
              ))}
            </div>
            <div className="wdp-revbar" aria-hidden="true" />
          </>
        ) : (
          <>
            <h2 className="wdp-sr-only" id="wdp-reviews-heading">
              {s.heading}
            </h2>
            {widget ? (
              <div className="wdp-reviews__panel">
                <iframe className="wdp-reviews__frame" src={widget} title={`${ctx.settings.name} reviews on Google`} loading="lazy" height={1400} scrolling="no" />
              </div>
            ) : (
              <>
                <div className="wdp-reviews__head">
                  <span className="wdp-reviews__big">{s.rating}</span>
                  <span>
                    <span className="wdp-reviews__stars" aria-hidden="true">
                      ★★★★★
                    </span>
                    <span className="wdp-reviews__sub" style={{ display: "block" }}>
                      {s.sub}
                    </span>
                  </span>
                </div>
                <div className="wdp-rev-grid">
                  {s.items.map((r, i) => (
                    <article key={i} className="wdp-rev">
                      <div className="wdp-rev__stars" aria-label="5 out of 5 stars">
                        ★★★★★
                      </div>
                      <p>{r.text}</p>
                      <div className="wdp-rev__who">
                        <span className="wdp-rev__av" aria-hidden="true">
                          {r.initial}
                        </span>
                        <span>
                          <b>{r.name}</b>
                          <span>{r.meta}</span>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Split({ s, ctx }: { s: SplitSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  const team = s.variant === "team";
  return (
    <section className={team ? "wdp-split wdp-section wdp-about-team" : "wdp-split wdp-section"} id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container wdp-split__grid">
        <div className="wdp-split__body">
          {s.kicker ? <p className="wdp-kicker">{s.kicker}</p> : null}
          <h2 id={id}>
            <Rich text={s.heading} />
          </h2>
          {s.paragraphs.map((p, i) => (
            <p key={i}>
              <Rich text={p} />
            </p>
          ))}
        </div>
        <div className="wdp-split__img">
          <Photo img={s.image} sizes={team ? "(max-width:820px) 100vw, 480px" : "(max-width:820px) 100vw, 45vw"} />
        </div>
      </div>
    </section>
  );
}

function Capacity({ s, ctx }: { s: CapacitySection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-capacity" id={s.anchor} aria-labelledby={id}>
      <div className="wdp-container">
        <div className="wdp-capacity__grid">
          <div className="wdp-capacity__media">
            <Photo img={s.image} sizes="(max-width:860px) 100vw, 48vw" />
          </div>
          <div className="wdp-capacity__body">
            {s.kicker ? <p className="wdp-kicker wdp-kicker--light">{s.kicker}</p> : null}
            <h2 id={id}>
              <Rich text={s.heading} />
            </h2>
            {s.paragraphs.map((p, i) => (
              <p key={i}>
                <Rich text={p} />
              </p>
            ))}
            <div className="wdp-capacity__stats">
              {s.stats.map((st, i) => (
                <div key={i} className="wdp-cstat">
                  <b>{st.value}</b>
                  <span>{st.label}</span>
                </div>
              ))}
            </div>
            {s.button ? <Btn b={s.button} style={{ marginTop: 22 }} /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Maps, links, FAQ ---------- */

function MapBlock({ s, ctx }: { s: MapSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  const src = mapEmbedUrl(s.query, s.zoom);
  return (
    <section className={s.framed ? "wdp-area wdp-section" : "wdp-section"} id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        {s.framed ? (
          <div className="wdp-cmap" style={{ borderRadius: 20, overflow: "hidden", border: "1px solid var(--wdp-line)" }}>
            <iframe title={s.title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{ display: "block", width: "100%", height: 400, border: 0 }} src={src} />
          </div>
        ) : (
          <div className="wdp-cmap">
            <iframe title={s.title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={src} />
          </div>
        )}
      </div>
    </section>
  );
}

function Cities({ s, ctx }: { s: CitiesSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-cities wdp-section" id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        <div className="wdp-cities__grid">
          {s.links.map((l, i) => (
            <a key={i} href={l.href}>
              <PinIcon /> {l.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq({ s, ctx }: { s: FaqSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  return (
    <section className="wdp-faqwrap wdp-section" id={s.anchor} aria-labelledby={id} style={paper(s)}>
      <div className="wdp-container">
        <Head s={s} id={id} />
        <div className="wdp-faq">
          {s.items.map((q, i) => (
            <div key={i} className="wdp-qa">
              <button type="button" className="wdp-qa__q" aria-expanded="false" aria-controls={`${id}-a${i}`}>
                {q.question}{" "}
                <span className="pl" aria-hidden="true">
                  +
                </span>
              </button>
              <div className="wdp-qa__a" id={`${id}-a${i}`} role="region">
                <div>{q.answer}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- TTR OS page additions (lib/page-addition.ts) ---------- */

/**
 * A section a published TTR OS page addition adds. No new design: it is drawn as the site's existing text band
 * (heading, then the text in the site's prose style), or, when the addition gives a photo, as the split block
 * (the text beside the photo). Bullets and cards are part of the text.
 */
function Addition({ s, ctx }: { s: AdditionSection; ctx: Ctx }) {
  const id = `s${ctx.index}-h`;
  const text = (
    <div className="wdp-text__body">
      <PortableBody blocks={s.body} />
      {s.bullets.length ? (
        <ul>
          {s.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      ) : null}
      {s.cards.map((c, i) => (
        <Fragment key={i}>
          <h3>{c.href ? <a href={c.href}>{c.title}</a> : c.title}</h3>
          {c.text ? <p>{c.text}</p> : null}
        </Fragment>
      ))}
    </div>
  );
  if (s.image)
    return (
      <section className="wdp-split wdp-section wdp-csplit" aria-labelledby={id}>
        <div className="wdp-container wdp-split__grid">
          <div className="wdp-split__body">
            <h2 id={id}>{s.heading}</h2>
            {text}
          </div>
          <div className="wdp-split__img">
            <Photo img={s.image} sizes="(max-width:820px) calc(100vw - 40px), 45vw" />
          </div>
        </div>
      </section>
    );
  return (
    <section className="wdp-section wdp-cband" aria-labelledby={id}>
      <div className="wdp-container">
        <div className="wdp-section-head">
          <h2 id={id}>{s.heading}</h2>
        </div>
        <div className="wdp-cband__col">{text}</div>
      </div>
    </section>
  );
}

/* ---------- Renderer ---------- */

/** `startIndex`: where this list's numbering starts, so several lists on one page keep their heading ids apart. */
export function Sections({ sections, settings, trackPage, startIndex = 0 }: { sections: Section[]; settings: SiteSettings; trackPage: string; startIndex?: number }) {
  return (
    <>
      {sections.map((s, i) => {
        const index = startIndex + i;
        const ctx: Ctx = { index, settings, trackPage };
        const key = s._key ?? `${s._type}-${index}`;
        switch (s._type) {
          case "homeHero":
            return <HomeHero key={key} s={s} />;
          case "pageHero":
            return <PageHero key={key} s={s} ctx={ctx} />;
          case "proof":
            return <Proof key={key} s={s} />;
          case "trust":
            // The "As trusted & reviewed on" band was removed at Kia's request (Dec 2026); the CMS type stays.
            return null;
          case "benefits":
            return <Benefits key={key} s={s} />;
          case "help":
            return <Help key={key} s={s} ctx={ctx} />;
          case "services":
            return <Services key={key} s={s} ctx={ctx} />;
          case "projects":
            return <Projects key={key} s={s} ctx={ctx} />;
          case "insurance":
            return <Insurance key={key} s={s} ctx={ctx} />;
          case "reviews":
            return <Reviews key={key} s={s} ctx={ctx} />;
          case "areaMap":
            // "Click your city" was removed at the client's request (Nov 2026): the city lists in the
            // footer carry the #locations anchor instead. The CMS type stays so existing content validates.
            return null;
          case "map":
            return <MapBlock key={key} s={s} ctx={ctx} />;
          case "cities":
            return <Cities key={key} s={s} ctx={ctx} />;
          case "faq":
            return <Faq key={key} s={s} ctx={ctx} />;
          case "split":
            return <Split key={key} s={s} ctx={ctx} />;
          case "stats":
            return <Stats key={key} s={s} />;
          case "capacity":
            return <Capacity key={key} s={s} ctx={ctx} />;
          case "contactMethods":
            return <ContactMethods key={key} s={s} ctx={ctx} />;
          case "causes":
            return <Causes key={key} s={s} ctx={ctx} />;
          case "steps":
            return <Steps key={key} s={s} ctx={ctx} />;
          case "coverage":
            return <Coverage key={key} s={s} ctx={ctx} />;
          case "addition":
            return <Addition key={key} s={s} ctx={ctx} />;
          default:
            return null;
        }
      })}
    </>
  );
}
