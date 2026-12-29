import type { Link, NavGroup, NavItem, SiteSettings } from "@/lib/types";
import { getContentPages, getPages, getPosts } from "@/lib/content";
import { NOT_SERVED } from "@/lib/data/site";

/**
 * The header menu with its dropdowns, built from the site's own pages so a new page shows up by itself:
 * Services (every service page), Areas We Serve (every city page, by state) and Guides (TTR OS's content pages and
 * the blog posts). The top items and their order are Site settings' menu; Guides goes before About.
 * Pages set to noindex are left out.
 */
const STATES: [string, RegExp][] = [
  ["Virginia", /, VA$/],
  ["DC & Maryland", /, (DC|MD)$/],
];

export async function getNav(settings: SiteSettings): Promise<NavItem[]> {
  const [pages, content, posts] = await Promise.all([getPages(), getContentPages(), getPosts()]);
  const live = <T extends { seo: { noIndex?: boolean } }>(list: T[]) => list.filter((x) => !x.seo.noIndex);

  const services: NavGroup[] = [{ links: live(pages.filter((p) => p.kind === "service")).map((p) => ({ label: p.name, href: `/${p.slug}/` })) }];

  // The city pages, plus the old site's Alexandria page (its own template, listed in the footer).
  // Not Winchester or Martinsburg: the client doesn't serve West Virginia (Dec 23; TTR-3973). Their pages stay; they're just not listed.
  const cities: Link[] = live(pages.filter((p) => p.kind === "location")).map((p) => ({ label: p.name, href: `/${p.slug}/` })).filter((c) => !NOT_SERVED.paths.includes(c.href));
  const alexandria = settings.footer.columns.flatMap((c) => c.links).find((l) => l.href === "/water-damage-restoration-alexandria-va/");
  if (alexandria && !cities.some((c) => c.href === alexandria.href)) cities.push({ label: "Alexandria, VA", href: alexandria.href });
  const locations: NavGroup[] = STATES.map(([heading, re]) => ({ heading, links: cities.filter((c) => re.test(c.label)) })).filter((g) => g.links.length);

  const guides: NavGroup[] = [
    { heading: "Guides", links: live(content).map((c) => ({ label: c.title, href: `/${c.slug}/` })) },
    { heading: "From the blog", links: live(posts).map((p) => ({ label: p.title, href: `/${p.slug}/` })) },
  ].filter((g) => g.links.length);

  const items: NavItem[] = [];
  // No "Reviews" item: the reviews are on the home page, About and every service page (Kia, Dec 2026).
  for (const m of settings.menu.filter((x) => x.href !== "/#reviews")) {
    if (/about/i.test(m.label) && guides.length) items.push({ label: "Guides", href: "/category/water-damage-guides/", groups: guides });
    if (m.href === "/#services") items.push({ ...m, groups: services });
    // "Areas We Serve" (the redesign's name for it): Sanity's menu still says "Locations", which the live site shows.
    else if (m.href === "/#locations") items.push({ ...m, label: m.label === "Locations" ? "Areas We Serve" : m.label, groups: locations });
    else items.push(m);
  }
  return items;
}
