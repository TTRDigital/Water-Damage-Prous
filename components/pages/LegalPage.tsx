import type { LegalPage as LegalData } from "@/lib/data/legal";
import { getSiteSettings } from "@/lib/content";
import { SiteShell } from "@/components/layout/SiteShell";
import { Rich } from "@/components/ui/Rich";

/**
 * A plain text page (the footer's Privacy, Terms and Accessibility): a short navy title band (the header's white
 * text needs a dark top, as on the photo heroes) and the text in the site's prose style (.wdp-text).
 */
export async function LegalPage({ page }: { page: LegalData }) {
  const settings = await getSiteSettings();
  return (
    <SiteShell path={`/${page.slug}/`}>
      <section className="wdp-legal-hero" aria-labelledby="wdp-legal-title">
        <div className="wdp-container">
          <p className="wdp-kicker">{page.kicker}</p>
          <h1 id="wdp-legal-title">{page.title}</h1>
          <p className="wdp-legal-hero__date">Last updated {page.updated}</p>
        </div>
      </section>
      <section className="wdp-section wdp-text" aria-label={page.title}>
        <div className="wdp-container">
          <div className="wdp-text__body">
            {page.body(settings).map((b, i) =>
              "h2" in b ? (
                <h2 key={i}>{b.h2}</h2>
              ) : "ul" in b ? (
                <ul key={i}>
                  {b.ul.map((li, j) => (
                    <li key={j}>{li}</li>
                  ))}
                </ul>
              ) : (
                <p key={i}>
                  <Rich text={b.p} />
                </p>
              ),
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
