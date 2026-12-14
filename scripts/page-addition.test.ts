/** `npm test`: TTR OS page additions (lib/page-addition.ts) on the site's own pages. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { additionSections, applyAddition, hasAddition } from "../lib/page-addition.ts";
import { fallbackPages } from "../lib/data/pages.ts";
import { demoAddition, emptyAddition } from "../lib/data/addition-demo.ts";
import type { Page, PageHeroSection, HomeHeroSection } from "../lib/types.ts";

const p = (text: string) => [{ _type: "block" as const, _key: text.slice(0, 5), style: "normal" as const, markDefs: [], children: [{ _type: "span" as const, _key: "s", text, marks: [] }] }];
const page = (slug: string) => structuredClone(fallbackPages.find((x) => x.slug === slug)) as Page;
const hero = (pg: Page) => pg.sections.find((s) => s._type === "pageHero") as PageHeroSection;
const types = (pg: Page) => pg.sections.map((s) => s._type);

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
  const out = applyAddition(base, demoAddition);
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
