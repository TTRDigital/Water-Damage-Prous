import Link from "next/link";
import type { NavItem, SiteSettings } from "@/lib/types";
import { CallIcon } from "@/components/ui/Icon";

/**
 * The header: transparent over the photo heroes, solid once the page scrolls (components/layout/SiteScripts.tsx).
 * The menu's dropdowns list the site's own pages (lib/nav.ts): on wide screens they open on hover, on focus or
 * with the arrow button; in the phone menu each group opens with its button. The call button stays in the header
 * on desktop; phones get the call bar.
 */
export function Header({ settings, nav, onHome }: { settings: SiteSettings; nav: NavItem[]; onHome: boolean }) {
  // On the home page the menu's /#section links stay on the page (#section), as before.
  const href = (h: string) => (onHome && h.startsWith("/#") ? h.slice(1) : h);
  return (
    <header className="wdp-header" id="wdpHeader">
      <div className="wdp-container wdp-container--wide wdp-header__in">
        {/* No aria-label: the link is named by its visible text (the logo is decorative), so speech users can say what they see. */}
        <Link className="wdp-brand" href="/" prefetch={false}>
          {/* Low priority: React would otherwise preload this small logo at high priority, next to the hero photo. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- small PNG logo, no preload */}
          <img className="wdp-brand__mark" src={settings.logo.src} alt={settings.logo.alt} width={41} height={40} decoding="async" fetchPriority="low" />
          <span className="wdp-brand__name">
            {settings.name}
            <small>{settings.tagline}</small>
          </span>
        </Link>
        <nav className="wdp-nav" id="wdpNav" aria-label="Primary">
          <ul className="wdp-nav__list">
            {nav.map((m, i) => {
              const id = `wdp-sub-${i}`;
              const wide = (m.groups?.length ?? 0) > 1;
              return (
                <li key={m.href} className={m.groups ? "wdp-nav__item has-sub" : "wdp-nav__item"}>
                  <a className="wdp-nav__link" href={href(m.href)}>
                    {m.label}
                  </a>
                  {m.groups ? (
                    <>
                      <button className="wdp-nav__more" type="button" aria-expanded="false" aria-controls={id}>
                        <span className="wdp-sr-only">{`Show ${m.label} pages`}</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                      <div className={wide ? "wdp-sub wdp-sub--wide" : "wdp-sub"} id={id}>
                        <div className="wdp-sub__in">
                          {m.groups.map((g, j) => (
                            <div key={j} className="wdp-sub__group">
                              {g.heading ? <p className="wdp-sub__head">{g.heading}</p> : null}
                              <ul>
                                {g.links.map((l) => (
                                  <li key={l.href}>
                                    <a href={l.href}>{l.label}</a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
        <span className="wdp-header__spacer" />
        <a className="wdp-btn wdp-btn--primary wdp-header__call wdp-header__call--desktop" href={settings.phoneHref} data-track="click_to_call">
          <CallIcon />
          {settings.phone}
        </a>
        <button className="wdp-navtoggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="wdpNav">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
      </div>
    </header>
  );
}
