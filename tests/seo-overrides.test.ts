// The SEO fields kept in seo/overrides.json (TTR-5955): which entry a page gets, when its structured data replaces the
// site's own, which pictures get alt text from the file, and that every page shell prints the file's structured data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fillMissingAlt, overrideFor, overrideSchema, overrides, pagesWithSchema, pictureKey, type SeoOverrides } from "../lib/seo-overrides.ts";

const BUSINESS = { "@context": "https://schema.org", "@type": "LocalBusiness", name: "A" };
const GRAPH = { "@context": "https://schema.org", "@graph": [{ "@type": "WebPage", name: "B" }] };
const file = (pages: SeoOverrides["pages"]): SeoOverrides => ({ version: 1, pages });
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("the file in the repo is one the site can read: real page addresses and valid structured data", () => {
  assert.equal(overrides.version, 1);
  for (const [path, entry] of Object.entries(overrides.pages)) {
    assert.match(path, /^\/([a-z0-9-]+\/?)*$/, path);
    if (entry.jsonLd) assert.ok(overrideSchema(entry), `${path}: structured data`);
  }
});

test("a page gets its own entry, with or without the slash, and no other page's", () => {
  const f = file({ "/": { title: "Home" }, "/about/": { title: "About" }, "/category/water-damage-guides": { title: "Guides" } });
  assert.equal(overrideFor("/", f).title, "Home");
  assert.equal(overrideFor("/about", f).title, "About");
  assert.equal(overrideFor("/about/", f).title, "About");
  assert.equal(overrideFor("/category/water-damage-guides/", f).title, "Guides");
  assert.deepEqual(overrideFor("/vienna/", f), {});
  assert.deepEqual(overrideFor("/anything/", file({})), {});
});

test("structured data: one block, a list, and a list with an @graph block", () => {
  for (const v of [BUSINESS, GRAPH, [BUSINESS, { "@type": "BreadcrumbList" }], [BUSINESS, GRAPH]]) assert.deepEqual(overrideSchema({ jsonLd: JSON.stringify(v) }), v);
});

test("structured data that isn't valid, or has ratings or reviews, is left out, so the page keeps its own", () => {
  const bad = ["", "not json", "{}", "[]", "null", "7", '{"name":"no type"}', '[{"@type":"WebPage"},{"name":"x"}]', '{"@graph":[]}', '{"@graph":[{"name":"x"}]}'];
  bad.push(JSON.stringify({ ...BUSINESS, aggregateRating: { "@type": "AggregateRating", ratingValue: 5 } }), JSON.stringify([BUSINESS, { "@type": "Review" }]));
  for (const b of bad) assert.equal(overrideSchema({ jsonLd: b }), null, b);
  assert.equal(overrideSchema({ title: "Only a title" }), null);
  const f = file({ "/": { jsonLd: JSON.stringify(BUSINESS) }, "/about/": { jsonLd: "not json" }, "/contact/": { title: "T" }, "/vienna/": { jsonLd: JSON.stringify([GRAPH]) } });
  assert.deepEqual(pagesWithSchema(f), ["/", "/vienna"]);
});

test("one photo has one key under each of its addresses", () => {
  const cdn = "https://cdn.sanity.io/images/q30nj6mr/production/abc-800x600.jpg";
  assert.equal(pictureKey(cdn), pictureKey(`${cdn}?w=640&q=75&fit=max&auto=format`));
  assert.equal(pictureKey(cdn), pictureKey("/sanity-cdn/images/q30nj6mr/production/abc-800x600.jpg?w=1440&q=75&fit=max&fm=webp"));
  assert.equal(pictureKey(cdn), pictureKey(`/_next/image?url=${encodeURIComponent(cdn)}&w=640&q=75`));
  assert.equal(pictureKey("/images/uploads/2026/12/wdp-team-1520.jpg"), pictureKey("https://waterdamageprous.com/images/uploads/2026/12/wdp-team-640.webp"));
  assert.notEqual(pictureKey("/images/uploads/2026/12/wdp-team-1520.jpg"), pictureKey("/images/uploads/2026/12/wdp-consult-1440.jpg"));
  assert.notEqual(pictureKey(cdn), pictureKey(cdn.replace(".jpg", ".png")));
});

test("alt text goes only to a picture that has none, wherever it sits in the content", () => {
  const src = "https://cdn.sanity.io/images/q30nj6mr/production/abc-800x600.jpg";
  const f = file({ "/": { alt: { [`${src}?w=640&q=75&fit=max&auto=format`]: "A crew drying a basement" } } });
  const content = { title: "T", hero: { image: { src, alt: "", width: 800 } }, cards: [{ image: { src, alt: "Its own text" } }, { image: { src } }, { image: { src: `${src}x`, alt: "" } }], none: null };
  assert.deepEqual(fillMissingAlt(content, f), {
    ...content,
    hero: { image: { src, alt: "A crew drying a basement", width: 800 } },
    cards: [{ image: { src, alt: "Its own text" } }, { image: { src, alt: "A crew drying a basement" } }, { image: { src: `${src}x`, alt: "" } }],
  });
  assert.equal(fillMissingAlt(content, file({ "/": { title: "T" } })), content, "nothing to add: the content is passed on as it is");
});

test("every page shell gets the page's address, so the file's structured data is printed on every page", () => {
  for (const s of ["components/layout/SiteShell.tsx", "components/legacy/LegacyShell.tsx"]) assert.match(read(s), /<JsonLd data={businessSchema\(settings\)} path={path} \/>/, s);
  const callers = ["app/(site)/[slug]/page.tsx", "app/(site)/category/[slug]/page.tsx", "components/pages/SectionPage.tsx", "components/pages/ContentPageView.tsx", "components/pages/LegalPage.tsx"];
  for (const c of callers) {
    const shells = read(c).match(/<(SiteShell|LegacyShell)\b[^>]*>/g) ?? [];
    assert.ok(shells.length, c);
    for (const tag of shells) assert.match(tag, /\bpath=/, `${c}: ${tag}`);
  }
  assert.match(read("lib/seo.ts"), /overrideFor\(path\)/);
});
