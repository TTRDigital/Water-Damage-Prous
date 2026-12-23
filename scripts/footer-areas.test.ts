import assert from "node:assert/strict";
import { test } from "node:test";

import { legacyFooter, legacyHeader } from "@/lib/data/legacy";
import { legalPages } from "@/lib/data/legal";
import { fallbackPages } from "@/lib/data/pages";
import { fallbackCategories, fallbackPosts, fallbackTextPages } from "@/lib/data/posts";
import { fallbackSettings, REMOVED_CONTACTS } from "@/lib/data/site";

/* The built-in text (TTR-3973). What Sanity holds wins over it, so the same edits are needed there. */

test("the footer names no West Virginia", () => {
  const shown = JSON.stringify([fallbackSettings.footer, fallbackSettings.areaServed, fallbackPages.map((p) => p.footerLinkLabels)]);
  assert.doesNotMatch(shown, /\bWV\b|West Virginia|Martinsburg/);
  assert.doesNotMatch(JSON.stringify([fallbackSettings.footer, fallbackPages.map((p) => p.footerLinkLabels)]), /Winchester/);
  assert.match(fallbackSettings.footer.copyright, /VA · DC · MD$/);
});

test("the city links claim no number of cities", () => {
  const intros = fallbackPages.flatMap((p) => p.sections.flatMap((s) => (s._type === "cities" && s.heading?.startsWith("Serving your city") ? [s.intro ?? ""] : [])));
  assert.equal(intros.length, 4);
  for (const i of intros) assert.doesNotMatch(i, /\d+\+/);
});

test("the old template writes the state as VA", () => {
  assert.doesNotMatch(legacyHeader.html + legacyFooter.html, /\bVa\b/);
});

test("a removed contact address is nowhere in the built-in text, in any spelling (TTR-4005)", () => {
  const legal = legalPages.map((p) => p.body(fallbackSettings));
  const text = JSON.stringify([legacyHeader, legacyFooter, fallbackSettings, fallbackPages, fallbackPosts, fallbackCategories, fallbackTextPages, legal]).toLowerCase();
  for (const address of REMOVED_CONTACTS) assert.ok(!text.includes(address.toLowerCase()));
});
