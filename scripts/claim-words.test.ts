import assert from "node:assert/strict";
import { test } from "node:test";

import { withClaimWords } from "@/lib/claim-words";
import { CLAIM_LABELS, CLAIM_SENTENCES } from "@/lib/data/claim-words";
import { fallbackPages } from "@/lib/data/pages";
import { fallbackCategories, fallbackPosts, fallbackTextPages } from "@/lib/data/posts";
import { fallbackSettings } from "@/lib/data/site";
import type { PtBlock } from "@/lib/types";

type Span = [text: string, ...marks: string[]];
/** A paragraph as Sanity returns it. */
const p = (...spans: Span[]): PtBlock => ({ _type: "block", _key: "p", style: "normal", markDefs: [], children: spans.map(([text, ...marks], i) => ({ _type: "span", _key: `s${i}`, text, marks })) });
const said = (b: PtBlock) => b.children.map((c) => c.text).join("");
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-");
const builtIn = { fallbackPages, fallbackPosts, fallbackTextPages, fallbackCategories, fallbackSettings };

test("every earlier line is swapped, in a field, in a paragraph and in structured data", () => {
  for (const [old, now] of CLAIM_SENTENCES) {
    assert.deepEqual(withClaimWords({ answer: `Before ${old} after` }), { answer: `Before ${now} after` });
    assert.equal(withClaimWords(plain(old)), now);
    assert.equal(said(withClaimWords(p([`Before ${old} after`]))), `Before ${now} after`);
    const { structuredData } = withClaimWords({ structuredData: JSON.stringify({ "@type": "FAQPage", text: old }) });
    assert.deepEqual(JSON.parse(structuredData), { "@type": "FAQPage", text: now });
  }
});

test("a short label is swapped only where it is the whole text", () => {
  for (const [old, now] of CLAIM_LABELS) {
    assert.deepEqual(withClaimWords({ ticks: [old, ` ${plain(old)}`] }), { ticks: [now, now] });
    const longer = `Read this: ${old} (and more)`;
    assert.equal(withClaimWords(longer), longer);
  }
});

test("the town in the insurance band stays", () => {
  assert.equal(
    withClaimWords("We bill your insurance directly and handle the entire claim for you — from documentation to the final invoice — so most Vienna homeowners only pay their deductible."),
    "We bill your insurance directly and document everything for your claim — from the first photo to the final invoice — so most Vienna homeowners only pay their deductible.",
  );
});

test("bold words and links around a swap stay, and one that runs over several spans is swapped once", () => {
  const call = withClaimWords(p(["Call "], ["(571) 210-2498", "strong", "l0"], [" and we’ll walk you through both the cleanup and the claim."]));
  assert.deepEqual(call.children.map((c) => [c.text, c.marks]), [["Call ", []], ["(571) 210-2498", ["strong", "l0"]], [" and we’ll walk you through the cleanup and the records we give you for your claim. Your insurer or agent can tell you what’s covered.", []]]);

  const split = withClaimWords(p(["Insurance coordination.", "strong"], [" We document the damage thoroughly and "], ["work directly", "l0"], [" with your insurance company to help your claim move forward. Call us."]));
  assert.deepEqual(split.children.map((c) => [c.text, c.marks]), [
    ["Insurance records and billing.", ["strong"]],
    [" We document the damage thoroughly, answer your insurance company’s questions about our estimate, and bill them directly.", []],
    [" Call us.", []],
  ]);
});

test("other text stays as it is: the built-in content, a second pass, an editor's own words, SEO fields, customers' reviews and odd data", () => {
  assert.deepEqual(withClaimWords(builtIn), builtIn);
  const all = [...CLAIM_LABELS, ...CLAIM_SENTENCES];
  for (const [, now] of all) assert.equal(withClaimWords(now), now);
  const kept = {
    body: [p(["We bill your insurance directly."]), { _type: "block", _key: "empty" }],
    seo: { title: CLAIM_LABELS[0][0], description: CLAIM_SENTENCES[0][0] },
    review: "They handled everything with the insurance.",
    structuredData: "{ not json",
    order: 3,
    image: null,
  };
  assert.deepEqual(withClaimWords(kept), kept);
  assert.equal(withClaimWords(null), null);
});

test("the built-in pages don't offer to file, handle or negotiate a claim, or to explain coverage", () => {
  const offers = /\b(we|we’ll|and) (help you )?(file|handle|manage|open|negotiate)( (the|your))?( (whole|entire|insurance))* claim|understand your coverage|re-inspection|claim is accurate|walk you through (your|filing|both)|start (my|your) claim|claim advocacy|claims assistance|claims help near|works? with insurance adjusters/i;
  assert.deepEqual([...JSON.stringify(builtIn).matchAll(new RegExp(offers, "gi"))].map((m) => m[0]), []);
});
