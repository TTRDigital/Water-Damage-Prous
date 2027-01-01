/** `npm test`: TTR OS page additions (lib/page-addition.ts) on the site's own pages. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { ADDITION_QUERY, additionPaths, additionSections, applyAddition, findLoose, hasAddition, type PageAdditionDoc } from "../lib/page-addition.ts";
import { fallbackPages } from "../lib/data/pages.ts";
import type { Page, PageHeroSection, HomeHeroSection } from "../lib/types.ts";

const p = (text: string) => [{ _type: "block" as const, _key: text.slice(0, 5), style: "normal" as const, markDefs: [], children: [{ _type: "span" as const, _key: "s", text, marks: [] }] }];
const page = (slug: string) => structuredClone(fallbackPages.find((x) => x.slug === slug)) as Page;
const hero = (pg: Page) => pg.sections.find((s) => s._type === "pageHero") as PageHeroSection;
const types = (pg: Page) => pg.sections.map((s) => s._type);
const emptyAddition: PageAdditionDoc = { _id: "e", h1: " ", intro: [], firstSentence: { from: "", to: "" }, leadSentence: "", sections: [{ heading: "", body: p("No heading") }, { heading: "No text", body: [] }] };
const twoSections: PageAdditionDoc = { _id: "d", sections: [{ heading: "What to do first", body: p("Turn off the water.") }, { heading: "", body: p("Dropped: no heading.") }, { heading: "Drying times", bullets: ["Most rooms dry in 3 to 5 days"] }] };

test("an addition with nothing in it shows nothing", () => {
  assert.equal(hasAddition(null), false);
  assert.equal(hasAddition({ _id: "a" }), false);
  assert.equal(hasAddition(emptyAddition), false, "blank H1, empty intro, empty sentence change, sections without heading or text");
  assert.equal(hasAddition({ _id: "a", firstSentence: { from: "x", to: " " } }), false, "a sentence change needs both sides");
  assert.equal(additionSections([{ heading: "", body: p("no heading") }, { heading: "No text", body: [] }]).length, 0);
});

test("the H1 and a new first sentence go into the banner; the page's own words stay", () => {
  const base = page("water-damage-restoration");
  const out = applyAddition(base, { _id: "a", h1: "A New Heading", leadSentence: "A new first sentence." });
  assert.equal(hero(out).heading, "A New Heading");
  assert.equal(hero(out).sub, `A new first sentence. ${hero(base).sub}`);
  assert.deepEqual(types(out), types(base), "no sections added or moved");
  assert.equal(JSON.stringify(base), JSON.stringify(page("water-damage-restoration")), "the page's own copy is not edited in place");
});

test("one sentence changes in the opening words; a stale 'from' changes nothing", () => {
  const base = page("water-damage-restoration");
  const from = hero(base).sub.split(/(?<=\.)\s/)[0];
  assert.ok(from.length > 10);
  assert.equal(hero(applyAddition(base, { _id: "a", firstSentence: { from, to: "REPLACED." } })).sub.startsWith("REPLACED."), true);
  assert.equal(hero(applyAddition(base, { _id: "a", firstSentence: { from: "not on this page", to: "x" } })).sub, hero(base).sub);
});

test("new opening words replace them whole; the home page's banner uses its lead", () => {
  const base = page("water-damage-restoration");
  assert.equal(hero(applyAddition(base, { _id: "a", intro: p("Brand new opening words.") })).sub, "Brand new opening words.");
  const home = page("");
  const homeHero = (pg: Page) => pg.sections.find((s) => s._type === "homeHero") as HomeHeroSection;
  const out = applyAddition(home, { _id: "a", h1: "Home H1", leadSentence: "Lead." });
  assert.equal(homeHero(out).heading, "Home H1");
  assert.equal(homeHero(out).lead, `Lead. ${homeHero(home).lead}`);
});

test("added sections go before the page's closing questions, city links and inquiry form", () => {
  const base = page("vienna");
  const out = applyAddition(base, twoSections);
  const t = types(out);
  const first = t.indexOf("addition");
  assert.equal(t.filter((x) => x === "addition").length, 2, "the section without a heading is dropped");
  for (const closing of ["cities", "faq", "help"] as const) if (t.includes(closing)) assert.ok(t.indexOf(closing) > first, closing);
  assert.deepEqual(t.filter((x) => x !== "addition"), types(base), "the page's own sections keep their order");
});

test("the site's text markers are not read from an addition: *accent* and [link](url) show as typed", () => {
  const out = applyAddition(page("water-damage-restoration"), { _id: "a", h1: "Fast *help* [here](https://x.test)" });
  assert.equal(hero(out).heading, "Fast help here (https://x.test)");
});

test("TTR-6091, Ben's guard: only a published addition reaches the live page; a draft is read only in a signed preview", () => {
  const root = new URL("..", import.meta.url);
  const fetchSrc = readFileSync(new URL("lib/sanity/fetch.ts", root), "utf8");
  const contentSrc = readFileSync(new URL("lib/content.ts", root), "utf8");
  // visitors read the published perspective; drafts only with the read token while draft mode (a signed TTR OS preview) is on
  assert.match(fetchSrc, /perspective: token \? "drafts" : "published"/);
  assert.match(fetchSrc, /return token && \(await isPreview\(\)\) \? token : undefined;/);
  // the addition query leaves drafts out on top of that, and the page reads it through that query
  assert.match(ADDITION_QUERY, /^\*\[_type == "pageAddition" && !\(_id in path\("drafts\.\*\*"\)\) && path in \$paths\]/);
  assert.match(contentSrc, /sanityFetch<PageAdditionDoc \| null>\(ADDITION_QUERY/);
  // a draft document handed over by mistake changes nothing, not even with an H1, sentence and sections in it
  const base = page("water-damage-restoration");
  const draft: PageAdditionDoc = { _id: "drafts.add-1", h1: "Draft H1", leadSentence: "Draft sentence.", sections: twoSections.sections };
  assert.equal(hasAddition(draft), false);
  assert.equal(hasAddition({ ...draft, _id: "add-1" }), true, "the same words, published, do show");
  assert.deepEqual(additionPaths("/bethesda/"), ["/bethesda/", "/bethesda"]);
  assert.deepEqual(additionPaths(""), ["/"]);
  assert.equal(hero(base).heading, hero(page("water-damage-restoration")).heading);
});

test("TTR-6091, Ben's guard: the H1 from Sanity is visible words under the same gate", () => {
  const base = page("water-damage-restoration");
  // no published addition: the H1 and opening words are the page's own, whatever is in a draft
  for (const none of [null, undefined, { _id: "drafts.x", h1: "Draft H1" }, emptyAddition] as (PageAdditionDoc | null | undefined)[]) {
    const shown = hasAddition(none) ? applyAddition(base, none) : base;
    assert.equal(hero(shown).heading, hero(base).heading);
    assert.equal(hero(shown).sub, hero(base).sub);
  }
  // a published addition with an H1: that H1 is shown, plain
  assert.equal(hero(applyAddition(base, { _id: "add-1", h1: "Approved H1" })).heading, "Approved H1");
});

test("TTR-6090: the sentence read off the live page matches the banner's short format (accents, links, spaces, quotes, entities)", () => {
  assert.deepEqual(findLoose("We dry *fast* homes.", "We dry fast homes."), { at: 0, end: 20 });
  assert.ok(findLoose("Call [our crew](/contact/) now. More.", "Call our crew now."));
  assert.ok(findLoose("It\u2019s  done.", "It's done."));
  assert.ok(findLoose("Tom &amp; Jerry dry it.", "Tom & Jerry dry it."));
  assert.equal(findLoose("We dry homes.", "We dry houses."), null, "words must still match");
  const base = page("water-damage-restoration");
  const sub = hero(base).sub;
  const first = sub.replace(/\*/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").split(/(?<=\.)\s/)[0];
  const out = hero(applyAddition(base, { _id: "a", firstSentence: { from: first.replace(/ /g, "\u00a0"), to: "Swapped." } })).sub;
  assert.ok(out.startsWith("Swapped."), out);
});
