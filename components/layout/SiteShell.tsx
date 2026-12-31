import type { ReactNode } from "react";
import type { Link } from "@/lib/types";
import { getSiteSettings } from "@/lib/content";
import { getNav } from "@/lib/nav";
import { businessSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CallBar } from "@/components/layout/CallBar";
import { SiteScripts } from "@/components/layout/SiteScripts";
import { ChatWidget } from "@/components/layout/ChatWidget";
import { Analytics } from "@/components/layout/Analytics";
import { AttributionCapture } from "@/components/forms/AttributionCapture";

/**
 * Header, footer and site-wide behaviors around a page. `footerLinkLabels`: footer links this page
 * labels differently (see Page.footerLinkLabels).
 */
/** ttrDesign: set only by the TTR OS content page template (data-ttr-design on <main>, read by TTR OS's design check). */
/** path: the page's address, for its structured data from seo/overrides.json (components/ui/JsonLd.tsx). */
export async function SiteShell({ children, path, onHome = false, footerLinkLabels, ttrDesign }: { children: ReactNode; path?: string; onHome?: boolean; footerLinkLabels?: Link[]; ttrDesign?: string }) {
  const settings = await getSiteSettings();
  const nav = await getNav(settings);
  return (
    <>
      <JsonLd data={businessSchema(settings)} path={path} />
      <a href="#main" className="wdp-skip">
        Skip to content
      </a>
      <Header settings={settings} nav={nav} onHome={onHome} />
      <main id="main" tabIndex={-1} style={{ outline: "none" }} {...(ttrDesign ? { "data-ttr-design": ttrDesign } : {})}>
        {children}
      </main>
      <Footer settings={settings} linkLabels={footerLinkLabels} />
      <CallBar phone={settings.phone} phoneHref={settings.phoneHref} />
      <SiteScripts />
      <ChatWidget />
      <AttributionCapture />
      <Analytics />
    </>
  );
}
