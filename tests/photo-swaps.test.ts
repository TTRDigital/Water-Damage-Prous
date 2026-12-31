// Photo and word swaps (TTR-6226 for Water Damage Pro): only what a section page shows changes; headings, buttons, questions and answers, reviews and SEO
// keep the built-in copy; a swapped photo drops the old site's <picture> markup and says which swap it is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applySwaps, applyPhotoSwaps, applyTextSwaps, swapsFromCms, photosOn, ttrAttr, NO_SWAPS } from "../lib/photo-swaps.ts";
import { fallbackPages } from "../lib/data/pages.ts";

const SRC = "/images/uploads/2026/12/wdp-flood-house-1440.jpg";
const img = { src: SRC, alt: "Built-in", width: 1440, height: 1080, picture: { srcset: `${SRC} 1440w`, sizes: "100vw" } };
const SWAP = { src: "https://cdn.sanity.io/images/p/d/abc-1600x1200.webp", alt: "", width: 1600, height: 1200 };
const LINE = "We dry out flooded homes across Fort Lauderdale fast.";
const sections = [
  { _type: "split", heading: LINE, paragraphs: [LINE, "Short line"], image: img, kicker: LINE },
  { _type: "faq", items: [{ question: LINE, answer: LINE }] },
  { _type: "reviews", heading: "Reviews", items: [{ text: LINE, name: "Ana", initial: "A", meta: "Google" }] },
  { _type: "benefits", items: [{ icon: "drop", title: LINE, text: LINE }] },
];

test("the photoSwaps document as the page reads it; anything unusable is left out", () => {
  const s = swapsFromCms({ swaps: [{ _key: "sw1", from: SRC, image: { src: "x" } }, { _key: "sw2", from: "/images/x.jpg", image: {} }],
    textSwaps: [{ _key: "tx1", from: LINE, text: "We dry homes fast." }, { _key: "tx2", from: "Too short", text: "x" }] }, (v) => (v.src ? SWAP : null));
  assert.deepEqual(s.photos.map((p) => p.key), ["sw1"]);
  assert.deepEqual(s.words.map((w) => w.key), ["tx1"]);
});

test("a swapped photo shows the new picture, drops the old <picture> markup and carries its place for the editing bar", () => {
  const out = applyPhotoSwaps(sections, [{ key: "sw1", from: SRC, image: SWAP }]);
  const swapped = (out[0] as { image: typeof img & { ttrField?: string } }).image;
  assert.equal(swapped.src, SWAP.src);
  assert.equal(swapped.picture, undefined, "so Photo renders it through next/image, not the built-in file's srcset");
  assert.deepEqual(ttrAttr(swapped), { "data-ttr-field": 'swaps[_key=="sw1"].image' });
  assert.deepEqual(ttrAttr(img), {});
});

test("words change only in body text: never a heading, kicker, title, question, answer or review", () => {
  const out = applyTextSwaps(sections, [{ key: "tx1", from: LINE, text: "We dry homes fast." }]) as typeof sections;
  assert.equal((out[0] as { paragraphs: string[] }).paragraphs[0], "We dry homes fast.");
  assert.equal((out[0] as { heading: string }).heading, LINE);
  assert.equal((out[0] as { kicker: string }).kicker, LINE);
  assert.deepEqual(out[1], sections[1], "questions and answers feed the FAQPage schema");
  assert.deepEqual(out[2], sections[2], "reviews stay");
  assert.equal((out[3] as { items: { title: string; text: string }[] }).items[0].text, "We dry homes fast.");
  assert.equal((out[3] as { items: { title: string }[] }).items[0].title, LINE);
});

test("no swaps: every built-in page is exactly as built; the plan lists each page's own photos", () => {
  for (const p of fallbackPages) assert.deepEqual(applySwaps(p.sections, NO_SWAPS), p.sections);
  const plan = JSON.parse(readFileSync("content/photo-swaps-plan.json", "utf8")) as Record<string, { from: string; file: string }[]>;
  assert.deepEqual(plan["/"].map((p) => p.from), photosOn(fallbackPages.find((p) => p.slug === "")!.sections));
  for (const list of Object.values(plan)) for (const p of list) assert.ok(p.from.startsWith("/images/") && p.from === p.file);
});
