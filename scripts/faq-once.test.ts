import assert from "node:assert/strict";
import { test } from "node:test";

import { withoutRepeatedFaq } from "@/lib/faq-once";
import type { PtBlock } from "@/lib/types";

const p = (text: string, style: PtBlock["style"] = "normal"): PtBlock => ({ _type: "block", _key: text, style, markDefs: [], children: [{ _type: "span", _key: "s", text, marks: [] }] });
const said = (blocks: PtBlock[]) => blocks.map((b) => b.children.map((c) => c.text).join(""));

const items = [
  { q: "How soon can you come?", a: [p("We answer day and night.")] },
  { q: "Do I need to be home?", a: [p("Someone has to let us in."), p("After that you can leave.")] },
  { q: "Is it loud?", a: [p("The fans are.")] },
];
const page = (over: { intro?: PtBlock[]; parts?: { title: string; blocks: PtBlock[] }[]; before?: PtBlock[]; after?: PtBlock[] }) => ({
  intro: over.intro ?? [],
  parts: over.parts ?? [],
  faq: { before: over.before ?? [], items, after: over.after ?? [] },
});

test("a plain copy of the answers above the questions is left out", () => {
  const all = "We answer day and night. Someone has to let us in. After that you can leave. The fans are.";
  assert.deepEqual(said(withoutRepeatedFaq(page({ before: [p("Good to know first."), p(all)] })).faq!.before), ["Good to know first."]);
  assert.deepEqual(said(withoutRepeatedFaq(page({ before: items.flatMap((i) => i.a) })).faq!.before), []);
});

test("a second FAQ section goes with its heading, with or without the questions", () => {
  const parts = [
    { title: "Drying", blocks: [p("Fans run for days.")] },
    { title: "Quick answers", blocks: [p("Is it loud? The fans  are."), p("How soon can you come?", "h3"), p("We answer day and night.")] },
  ];
  assert.deepEqual(withoutRepeatedFaq(page({ parts })).parts.map((x) => x.title), ["Drying"]);
});

test("the questions and answers themselves are never touched", () => {
  assert.deepEqual(withoutRepeatedFaq(page({ before: items.flatMap((i) => i.a) })).faq!.items, items);
});

test("text of its own stays", () => {
  const keep = [
    [p("The fans are.")], // one answer, repeated once
    [p("How soon can you come?"), p("Is it loud?")], // questions without answers
    [p("We answer day and night. The fans are. Call us.")], // a word more
    [p("We answer day and night."), p("In between."), p("The fans are.")], // not side by side
  ];
  for (const blocks of keep) {
    const out = withoutRepeatedFaq(page({ intro: blocks, parts: [{ title: "Part", blocks }], before: blocks, after: blocks }));
    for (const b of [out.intro, out.parts[0].blocks, out.faq!.before, out.faq!.after]) assert.deepEqual(b, blocks);
  }
});

test("a page without an FAQ stays as it is", () => {
  const bare = { intro: [p("Hello.")], parts: [], faq: null };
  assert.equal(withoutRepeatedFaq(bare), bare);
});
