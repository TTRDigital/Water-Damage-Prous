/** `npm test`: lib/claims.ts takes the unverified claims out of Sanity-shaped content. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { dropUnverifiedClaims, hasUnverifiedClaim } from "../lib/claims.ts";
import { fallbackPages } from "../lib/data/pages.ts";
import { fallbackSettings } from "../lib/data/site.ts";

// Loose JSON-like shapes, as Sanity returns them.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;

const anyClaim = (v: unknown) => JSON.stringify(v).match(/BBB|fastest, most trusted|1,000\+|more than 1,000/);

test("the built-in content has none of the claims", () => {
  assert.equal(anyClaim(fallbackPages), null);
  assert.equal(anyClaim(fallbackSettings), null);
});

test("site settings: badges dropped, footer description from the built-in text", () => {
  const cms = {
    ...fallbackSettings,
    trustBadges: ["IICRC", "5.0 Google", "BBB A+", "Yelp"],
    footer: { ...fallbackSettings.footer, badges: ["IICRC Certified", "Licensed & Insured", "BBB A+", "★ 5.0 Google"], description: "The DMV’s fastest, most trusted water, fire & storm damage restoration team. Locally owned in Vienna, VA — certified, insured, and on call 24/7." },
  };
  const out = dropUnverifiedClaims(cms, fallbackSettings);
  assert.deepEqual(out.trustBadges, ["IICRC", "5.0 Google", "Yelp"]);
  assert.deepEqual(out.footer.badges, ["IICRC Certified", "Licensed & Insured", "★ 5.0 Google"]);
  assert.equal(out.footer.description, fallbackSettings.footer.description);
});

test("pages: stat cells take the built-in cell, sentences are cut, SEO text is fixed", () => {
  const fb = fallbackPages.find((p) => p.slug === "vienna")!;
  const cms = structuredClone(fb) as Loose;
  const proof = cms.sections.find((s: Loose) => s._type === "proof");
  proof.items[0] = { _key: "kik", _type: "proofItem", label: "Homes Restored", mark: "check", value: "1,000+" };
  const split = cms.sections.find((s: Loose) => Array.isArray(s.paragraphs) && s.paragraphs.some((p: string) => p.startsWith("Our IICRC")));
  const i = split.paragraphs.findIndex((p: string) => p.startsWith("Our IICRC"));
  split.paragraphs[i] = split.paragraphs[i].replace("Our IICRC", "We’ve restored more than 1,000 homes and businesses across the DMV, and our IICRC");
  cms.seo.description = "Serving the DMV 24/7. 1,000+ homes restored, 5-star rated. Call (571) 210-2498.";
  const out = dropUnverifiedClaims(cms, fb) as Loose;
  assert.equal(anyClaim(out), null);
  assert.deepEqual(out.sections.find((s: Loose) => s._type === "proof").items[0], { value: "Direct", label: "Insurance Billing" });
  assert.deepEqual(out.sections, fb.sections);
  assert.equal(out.seo.description, "Serving the DMV 24/7. We document the damage and bill your insurance directly. Call (571) 210-2498.");
});

test("content without the claims is returned as it is", () => {
  const fb = fallbackPages[0];
  assert.equal(dropUnverifiedClaims(fb, fb), fb);
  assert.equal(hasUnverifiedClaim("call now for the fastest response"), false);
});
