import assert from "node:assert/strict";
import { test } from "node:test";

import { fallbackPages } from "@/lib/data/pages";
import { fallbackPosts, fallbackTextPages } from "@/lib/data/posts";
import { SAFER_WORDS } from "@/lib/data/safer-words";
import { withSaferWords } from "@/lib/safer-words";
import { postFaqs } from "@/lib/schema";
import type { PtBlock } from "@/lib/types";

type Span = [text: string, ...marks: string[]];
/** A paragraph as Sanity returns it. */
const p = (spans: Span[], more: Partial<PtBlock> = {}): PtBlock => ({ _type: "block", _key: "p", style: "normal", markDefs: [], children: spans.map(([text, ...marks], i) => ({ _type: "span", _key: `s${i}`, text, marks })), ...more });
const said = (blocks: PtBlock[]) => blocks.map((b) => b.children.map((c) => c.text).join(""));
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-");
const builtIn = { fallbackPages, fallbackPosts, fallbackTextPages };

/** The paragraph as the site's editor held it on December 26, 2026. */
const burstPipe = p(
  [["Shut off the "], ["main water valve", "l0"], [" — usually near where the line enters the house, in the basement or utility room. If the burst is at a single fixture and you know its local shut-off, use that instead. Then turn off electricity to any area where water is near outlets, appliances, or the panel. If water is coming through a ceiling, do not stand under a bulging section."]],
  { markDefs: [{ _type: "link", _key: "l0", href: "/water-damage-restoration/" }] },
);

test("the burst pipe article sends nobody to the valve through water near electricity, and keeps its link and the ceiling warning", () => {
  const out = withSaferWords([burstPipe]);
  assert.equal(out.length, 3);
  assert.match(said(out)[0], /^Look before you step in\. If you’re sure no water is near .* go straight to the main water valve/);
  assert.match(said(out)[1], /^If water is near anything electrical, or you can’t tell, stay out of it\. If you smell gas, .* Otherwise, turn off .* without stepping in water, and the panel, the floor and your hands are dry\. .* call the fire department\.$/);
  assert.match(said(out)[2], /^Close the valve in the meantime only if .* without stepping in water that could be touching anything electrical\. .* do not stand under a bulging section\.$/);
  assert.deepEqual(out[0].children.filter((c) => c.marks.length).map((c) => [c.text, c.marks]), [["main water valve", ["l0"]]]);
  assert.equal(new Set(out.flatMap((b) => [b._key, ...b.children.map((c) => c._key)])).size, 8);
});

test("every old line is swapped, in a paragraph, in plain text and in structured data", () => {
  for (const [old, now] of SAFER_WORDS) {
    const one = now.replace(/\n\n/g, " ");
    assert.equal(said(withSaferWords([p([[`Before ${old} after`]])])).join(" ").replace(/ +/g, " "), `Before ${one} after`.replace(/ +/g, " "));
    assert.equal(withSaferWords({ answer: old }).answer, one);
    // Typed with straight quotes and a plain dash
    assert.equal(withSaferWords(plain(old)), one);
    const { structuredData } = withSaferWords({ structuredData: JSON.stringify({ "@type": "FAQPage", text: old }) });
    assert.deepEqual(JSON.parse(structuredData), { "@type": "FAQPage", text: one });
  }
});

test("safe text stays as it is: the built-in pages, a second pass, an editor's own words, SEO fields and broken structured data", () => {
  assert.deepEqual(withSaferWords(builtIn), builtIn);
  for (const [old, now] of SAFER_WORDS) for (const [other] of SAFER_WORDS) assert.ok(!plain(now).includes(plain(other)), `"${other}" is still in the new words for "${old}"`);
  const own = [p([["Turn off the water, then call us."]])];
  assert.deepEqual(withSaferWords(own), own);
  const seo = { seo: { title: SAFER_WORDS[0][0], description: SAFER_WORDS[1][0] } };
  assert.deepEqual(withSaferWords(seo), seo);
  assert.equal(withSaferWords({ structuredData: "{ not json" }).structuredData, "{ not json");
});

test("a new paragraph in a list becomes its own item", () => {
  const item = p([["If it’s safe, shut off the water at the main valve and turn off electricity to affected areas."]], { listItem: "number", level: 1 });
  assert.deepEqual(withSaferWords([item]).map((b) => [b.listItem, b.level]), [["number", 1], ["number", 1]]);
});

test("the emergency steps start with a look at the water, and no other steps move", () => {
  const steps = (...titles: string[]) => titles.map((title) => ({ title, text: "" }));
  assert.deepEqual(withSaferWords({ items: steps("Stop the water", "Cut the power", "Move valuables") }).items, steps("Look before you step in", "Stop the water", "Move valuables"));
  assert.deepEqual(withSaferWords({ items: steps("Stop the water", "Call us") }).items, steps("Stop the water", "Call us"));
});

test("the answers that search engines get are the ones on the page", () => {
  const faq = [p([["Frequently asked questions"]], { style: "h2" }), p([["How do I clean a flooded basement myself?"]], { style: "h3" }), p([["For a small amount of clean water, you can remove items, extract with a wet/dry vac, and run fans and a dehumidifier. But anything more than an inch, water that’s been sitting, or any sewage backup needs professional extraction."]])];
  const [answer] = postFaqs(withSaferWords(faq));
  assert.match(answer.answer, /^Do it yourself only if .* stay out, and leave the power off until an electrician has checked it\./);
});

test("wherever the text says how to turn off the power, it asks for a dry way there, a dry panel and dry hands, and warns of gas first", () => {
  const texts = (v: unknown): string[] => (typeof v === "string" ? [v] : !v || typeof v !== "object" ? [] : (v as PtBlock)._type === "block" ? said([v as PtBlock]) : Object.values(v).flatMap(texts));
  const power = [...texts(builtIn), ...SAFER_WORDS.map(([, now]) => now)].filter((t) => /(turn|shut|cut|switch) off (the )?(power|electricity) at|\bmain breaker\b/i.test(t));
  assert.ok(power.length >= 35, String(power.length));
  for (const t of power) assert.match(t, /without stepping in water, and the panel, the floor and your hands are dry/);
  // The basement guide warns of gas at the start of the same step.
  const noGas = power.filter((t) => !/smell gas[^]*main breaker/.test(t));
  assert.ok(noGas.length <= 2, noGas.join("\n"));
});
