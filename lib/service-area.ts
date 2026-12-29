import { NOT_SERVED } from "@/lib/data/site";
import type { SiteSettings } from "@/lib/types";

/**
 * The service area the client gave (Dec 23; TTR-3973: "We do not serve West Virginia"): VA, DC and MD. Applied to the site settings as they come
 * from the CMS, so the footer, its copyright line and the schema's areaServed never name West Virginia, Winchester or Martinsburg, even while the
 * CMS still holds them. The words in each page's own text are the CMS's (edited there).
 */
const STATE = new RegExp(`\\s*(?:·|,|&|and)\\s*${NOT_SERVED.state}\\b`, "g");
const STATE_NAME = /,?\s*(?:and\s+)?West Virginia/g;

/** Pure: a heading, label or line without West Virginia ("DC · MD · WV" to "DC · MD"; "Serving VA · DC · MD · WV" to "Serving VA · DC · MD"). */
export function withoutState(s: string): string {
  return String(s || "").replace(STATE, "").replace(STATE_NAME, "").replace(/,\s*Maryland\s+service areas/, " and Maryland service areas").trim();
}

/** Pure: the settings with the footer, copyright and areaServed limited to the service area. */
export function servedOnly(s: SiteSettings): SiteSettings {
  const out = (href: string, label: string) => NOT_SERVED.paths.includes(href) || NOT_SERVED.names.some((n) => label.trim() === n || label.startsWith(`${n},`));
  return {
    ...s,
    footer: {
      ...s.footer,
      columns: s.footer.columns.map((c) => ({ ...c, heading: withoutState(c.heading), ariaLabel: withoutState(c.ariaLabel), links: c.links.filter((l) => !out(l.href, l.label)) })),
      copyright: withoutState(s.footer.copyright),
    },
    areaServed: s.areaServed.filter((a) => !new RegExp(`\\b${NOT_SERVED.state}$`).test(a.trim()) && !NOT_SERVED.names.some((n) => a.startsWith(n))),
  };
}
