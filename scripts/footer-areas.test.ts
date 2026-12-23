import assert from "node:assert/strict";
import { test } from "node:test";

import { legacyFooter, legacyHeader } from "@/lib/data/legacy";
import { fallbackPages } from "@/lib/data/pages";
import { fallbackSettings } from "@/lib/data/site";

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
