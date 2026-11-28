import type { ContentPage, PageHeroSection } from "@/lib/types";
import { getSiteSettings } from "@/lib/content";
import { breadcrumbSchema, customSchemas, faqSchema, postFaqs } from "@/lib/schema";
import { SiteShell } from "@/components/layout/SiteShell";
import { Sections } from "@/components/sections/Sections";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";

/**
 * A new page made in Sanity (type "contentPage"), in the main design: the same header and footer
 * as the section pages, the page hero (breadcrumb, title, the line under it and the call button,
 * which is the site's phone number as in the header), then the text. With a photo the hero is the
 * service pages' photo hero; without one it is the Contact page's plain dark band.
 */
export async function ContentPageView({ page }: { page: ContentPage }) {
  const settings = await getSiteSettings();
  const hero: PageHeroSection = {
    _type: "pageHero",
    variant: page.image ? "default" : "contact",
    image: page.image,
    breadcrumb: [{ label: "Home", href: "/" }, { label: page.title }],
    heading: page.title,
    sub: page.intro ?? "",
    buttons: [{ label: settings.phone, href: settings.phoneHref, style: "primary", phoneIcon: true }],
    ticks: [],
  };
  const faqs = postFaqs(page.body);
  return (
    <SiteShell>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}/` }])} />
      {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
      {customSchemas(page.structuredData).map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <Sections sections={[hero]} settings={settings} trackPage={page.slug} />
      {page.body.length ? (
        <section className="wdp-section wdp-text">
          <div className="wdp-container">
            <div className="wdp-text__body">
              <PortableBody blocks={page.body} />
            </div>
          </div>
        </section>
      ) : null}
    </SiteShell>
  );
}
