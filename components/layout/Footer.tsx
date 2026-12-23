import { Fragment } from "react";
import type { Link, SiteSettings } from "@/lib/types";
import { CallIcon, ClockIcon, PhoneOutlineIcon, PinIcon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { photo } from "@/lib/photos";

/**
 * The legal bar's links, with Terms after Privacy. Terms is added here, not only in lib/data/site.ts, because a list of
 * links saved in Sanity replaces the built-in one whole, and one saved before /terms/ existed would leave it out.
 */
function legalLinks(links: Link[]): Link[] {
  // A link typed in Sanity may lack the last slash.
  const goesTo = (l: Link, path: string) => l.href === path || `${l.href}/` === path;
  if (links.some((l) => goesTo(l, "/terms/"))) return links;
  const at = links.findIndex((l) => goesTo(l, "/privacy/")) + 1;
  return [...links.slice(0, at), { label: "Terms", href: "/terms/" }, ...links.slice(at)];
}

/**
 * The old site's footer: call band, brand + badges, link columns, contact, legal bar (Site settings).
 * `linkLabels`: links of the area columns this page labels differently (as the old pages did).
 */
export function Footer({ settings: s, linkLabels = [] }: { settings: SiteSettings; linkLabels?: Link[] }) {
  const f = s.footer;
  const label = (l: Link) => linkLabels.find((x) => x.href === l.href)?.label || l.label;
  return (
    <footer className="wdp-footer" aria-labelledby="wdp-footer-cta">
      <div className="wdp-footer__top">
        {/* The team in front of the truck: "certified technicians dispatched fast". */}
        <div className="wdp-footer__media" aria-hidden="true">
          <Photo img={photo("team", { sizes: "(max-width:900px) 100vw, 50vw", alt: "" })} sizes="50vw" />
        </div>
        <div className="wdp-container wdp-footer__top-in">
          <div>
            <h2 id="wdp-footer-cta">{f.ctaHeading}</h2>
            <p>{f.ctaText}</p>
          </div>
          <a className="wdp-btn wdp-btn--primary" href={s.phoneHref} data-track="click_to_call">
            <CallIcon />
            Call {s.phone}
          </a>
        </div>
      </div>
      <div className="wdp-container wdp-footer__cols" id="locations">
        <div className="wdp-footer__brandcol">
          <div className="wdp-footer__brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- small PNG logo */}
            <img className="wdp-footer__mark" src={s.logo.src} alt={s.logo.alt} width={34} height={33} loading="lazy" decoding="async" />
            {s.name}
          </div>
          <p className="wdp-footer__desc">{f.description}</p>
          <div className="wdp-footer__badges">
            {f.badges.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
        {f.columns.map((c) => (
          <nav key={c.heading} className="wdp-footer__col" aria-label={c.ariaLabel}>
            <h3>{c.heading}</h3>
            {c.links.map((l) => (
              <a key={l.href} href={l.href}>
                {label(l)}
              </a>
            ))}
          </nav>
        ))}
        <div className="wdp-footer__col">
          <h3>{f.companyHeading}</h3>
          <address className="wdp-footer__contact">
            <span>
              <PinIcon /> {s.street}, {s.city}, {s.region} {s.postalCode}
            </span>
            <a href={s.phoneHref} data-track="click_to_call">
              <PhoneOutlineIcon /> {s.phone}
            </a>
            <span>
              <ClockIcon /> {s.hoursText}
            </span>
          </address>
          <div className="wdp-footer__links2">
            {f.companyLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      {/* Design only: the name set large and faded, drawn by CSS from data-name (no text in the page). */}
      <div className="wdp-footer__wordmark" aria-hidden="true" data-design="footer-wordmark" data-name={s.name} />
      <div className="wdp-footer__bar">
        <div className="wdp-container wdp-footer__bar-in">
          <span>{f.copyright}</span>
          <span>
            {legalLinks(f.legalLinks).map((l, i) => (
              <Fragment key={l.href}>
                {i ? " · " : null}
                <a href={l.href}>{l.label}</a>
              </Fragment>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
