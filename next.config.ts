import type { NextConfig } from "next";
import { footerLinks, movedPages } from "./lib/legacy-redirects";
import { dataset, projectId } from "./sanity/env";

/*
 * Served by Vercel (a Node server, no static export). What the old SiteGround files did:
 * - lead forms: app/api/lead/route.ts (was public/api/lead.php); /api/lead.php is rewritten to it so pages
 *   and comment forms already open in a browser keep working
 * - redirects: movedPages below; the 410s, ?page_id= short links, old sitemaps and media files are in proxy.ts
 * - security headers, the CSP and caching: headers() below. Compression, https and www to the bare domain are Vercel's.
 */
// Same CSP as public/.htaccess had (not on the Studio at /cms, which talks to many Sanity hosts and is protected by Sanity login),
// plus the TTR OS host for the visit tracker, ttr-portal.vercel.app for TTR OS's client editing bar on review
// links (components/preview/ReviewBar.tsx, TTR-3355) and the GoHighLevel reviews widget (reputationhub.site, framed).
// A new third-party tag needs its host here.
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline' https://portal.ttrdigitalmarketing.com https://www.googletagmanager.com https://*.leadconnectorhq.com https://*.msgsndr.com https://ttr-portal.vercel.app; style-src 'self' 'unsafe-inline' https://*.leadconnectorhq.com https://*.msgsndr.com https://ttr-portal.vercel.app; img-src 'self' data: blob: https://cdn.sanity.io https://*.google-analytics.com https://*.googletagmanager.com https://*.google.com https://*.gstatic.com https://*.leadconnectorhq.com https://*.msgsndr.com https://ttr-portal.vercel.app; font-src 'self' data: https://*.leadconnectorhq.com https://*.msgsndr.com; connect-src 'self' https://portal.ttrdigitalmarketing.com https://www.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.leadconnectorhq.com https://*.msgsndr.com wss://*.leadconnectorhq.com https://ttr-portal.vercel.app; frame-src 'self' https://www.google.com https://maps.google.com https://*.leadconnectorhq.com https://*.msgsndr.com https://ttr-portal.vercel.app https://reputationhub.site; media-src 'self' https://*.leadconnectorhq.com https://*.msgsndr.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests";

const security = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

// One year: the photos keep their old media-library names and never change in place, the old stylesheet is
// requested with a version query (lib/data/legacy.ts) and its fonts are fixed files. A changed photo gets a new name.
const year = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

const nextConfig: NextConfig = {
  // Pages live at /about/ (matches the old WordPress URLs).
  trailingSlash: true,
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: "/api/lead.php", destination: "/api/lead" },
      // The home hero's Sanity photo, fetched on the page's own connection (components/ui/Photo.tsx, lib/image-loader.ts).
      // Only this site's own Sanity images, so it is not an open proxy.
      { source: `/sanity-cdn/images/${projectId}/${dataset}/:file`, destination: `https://cdn.sanity.io/images/${projectId}/${dataset}/:file` },
    ];
  },
  async redirects() {
    return [
      // TTR-3814: the production project's vercel.app addresses send every page, with its path and query, to the real
      // domain (and stay noindex, headers() below). The Studio (/cms), the API and Next's own files keep working there.
      // Preview deployments (water-damage-prous-git-<branch>-ttr15.vercel.app) do not match: they stay for staging.
      // The path pattern takes the whole path, trailing slash included (a plain /:path* would not).
      {
        source: "/:path((?!cms(?:/|$)|api/|_next/).*)",
        has: [{ type: "host" as const, value: "water-damage-prous(?:-ttr15)?\\.vercel\\.app" }],
        destination: "https://waterdamageprous.com/:path",
        statusCode: 301 as const,
      },
      ...[...movedPages, ...footerLinks].map(([from, to]) => ({ source: `/${from}`, destination: to, statusCode: 301 as const })),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      // Everything but the Studio gets the CSP.
      { source: "/((?!cms).*)", headers: [{ key: "Content-Security-Policy", value: csp }] },
      // Photos and the old stylesheet and fonts: a year (hashed /_next files are immutable by default, pages revalidate).
      { source: "/images/:path*", headers: year },
      { source: "/legacy/:path*", headers: year },
      // Only the real domain may be indexed: the vercel.app address and every preview get noindex.
      { source: "/:path*", missing: [{ type: "host", value: "waterdamageprous.com" }, { type: "host", value: "www.waterdamageprous.com" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  // The page CSS (about 14 KB) goes inline in <head> instead of two render-blocking requests: most visitors
  // arrive once, on a phone, in an emergency, so the first paint matters more than a cached stylesheet.
  experimental: { inlineCss: true },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Keep in sync with WIDTHS in scripts/optimize-images.mjs.
    deviceSizes: [480, 640, 828, 1080, 1440],
    imageSizes: [256, 384],
    qualities: [75],
  },
};

export default nextConfig;
