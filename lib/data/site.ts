import type { SiteSettings } from "@/lib/types";

/* Site-wide content from the old site's header, trust strip and footer (word for word). */

export const fallbackSettings: SiteSettings = {
  name: "Water Damage Pro",
  tagline: "FAST · LOCAL · TRUSTED",
  phone: "(571) 210-2498",
  phoneHref: "tel:+15712102498",
  street: "8858 Glenridge Ct",
  city: "Vienna",
  region: "VA",
  postalCode: "22182",
  // From the old site's LocalBusiness schema.
  latitude: 38.9012,
  longitude: -77.2653,
  hoursText: "Open 24/7 · 365 days",
  // The header and footer logo icon: TTR OS's alt text check counts an empty alt as missing on every page (TTR-5679), so it says what it is, like logoFull.
  logo: { src: "/images/uploads/2026/07/logo-icon.png", alt: "Water Damage Pro logo", width: 123, height: 120 },
  logoFull: { src: "/images/uploads/2025/04/Asset-13-1-removebg-preview.png", alt: "Water Damage Pro logo", width: 195, height: 222 },
  menu: [
    { label: "Services", href: "/#services" },
    { label: "Areas We Serve", href: "/#locations" },
    { label: "Reviews", href: "/#reviews" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],
  trustLabel: "As trusted & reviewed on",
  trustBadges: ["IICRC", "5.0 Google", "BBB A+", "Yelp", "Angi", "We Bill Insurance", "Licensed & Insured"],
  // The business's Google reviews, through GoHighLevel Reputation (client's embed code, Nov 2026).
  reviewsWidget: "https://reputationhub.site/reputation/widgets/review_widget/f6rMvtXNf1PrO8AG2SWY",
  footer: {
    ctaHeading: "Need help right now?",
    ctaText: "Certified technicians dispatched fast — 24/7 across the DMV.",
    description: "The DMV’s fastest, most trusted water, fire & storm damage restoration team. Locally owned in Vienna, VA — certified, insured, and on call 24/7.",
    badges: ["IICRC Certified", "Licensed & Insured", "BBB A+", "★ 5.0 Google"],
    columns: [
      {
        heading: "Services",
        ariaLabel: "Services",
        links: [
          { label: "Water Damage", href: "/water-damage-restoration/" },
          { label: "Flood & Basement", href: "/water-extraction/" },
          { label: "Fire & Smoke", href: "/fire-damage-restoration/" },
          { label: "Storm Damage", href: "/storm-damage-restoration/" },
          { label: "Commercial", href: "/commercial-water-damage/" },
          { label: "24/7 Emergency", href: "/emergency-water-damage/" },
          { label: "Insurance Claims", href: "/insurance-claims/" },
        ],
      },
      {
        heading: "Northern VA",
        ariaLabel: "Northern Virginia service areas",
        links: [
          { label: "Vienna", href: "/vienna/" },
          { label: "McLean", href: "/mclean/" },
          { label: "Tysons", href: "/tysons/" },
          { label: "Fairfax", href: "/fairfax/" },
          { label: "Arlington", href: "/arlington/" },
          { label: "Alexandria", href: "/water-damage-restoration-alexandria-va/" },
          { label: "Reston", href: "/reston/" },
        ],
      },
      {
        // No "WV" here: the footer names the same states as the header, VA, DC and MD (manager's fix 7, TTR-3973).
        heading: "DC · MD",
        ariaLabel: "DC and Maryland service areas",
        links: [
          { label: "Washington DC", href: "/washington-dc/" },
          { label: "Bethesda", href: "/bethesda/" },
          { label: "Rockville", href: "/rockville/" },
          { label: "Frederick", href: "/frederick/" },
          { label: "Fredericksburg", href: "/fredericksburg/" },
        ],
      },
    ],
    companyHeading: "Company",
    companyLinks: [
      { label: "About", href: "/about/" },
      { label: "Reviews", href: "/" },
      { label: "Contact", href: "/contact/" },
    ],
    copyright: "© 2026 Water Damage Pro · Serving VA · DC · MD",
    legalLinks: [
      { label: "Privacy", href: "/privacy/" },
      { label: "Terms", href: "/terms/" },
      { label: "Sitemap", href: "/sitemap/" },
      { label: "Accessibility", href: "/accessibility/" },
    ],
  },
  // The old site's LocalBusiness areaServed list.
  areaServed: [
    "Vienna VA",
    "McLean VA",
    "Tysons VA",
    "Falls Church VA",
    "Fairfax VA",
    "Reston VA",
    "Arlington VA",
    "Alexandria VA",
    "Ashburn VA",
    "Leesburg VA",
    "Washington DC",
    "Bethesda MD",
    "Rockville MD",
    "Silver Spring MD",
    "Frederick MD",
    "Fredericksburg VA",
  ],
};

/** The service area (the client, Dec 23; TTR-3973: "We do not serve West Virginia"): VA, DC and MD only. Winchester and Martinsburg come off every list
 *  (the footer, the menu, the schema's areaServed), even while the CMS still holds them, like REMOVED_CONTACTS below. Their own pages stay where they are. */
export const NOT_SERVED = { state: "WV", paths: ["/winchester/", "/martinsburg/"], names: ["Winchester", "Martinsburg"] };

/** Addresses Kia asked to take off the website (Dec 14, TTR-4005). Any contact card showing one is left out, even while the CMS still holds it. */
export const REMOVED_CONTACTS = ["waterdamageprous@gmail.com"];
