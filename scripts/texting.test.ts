/** `npm test`: the optional texting box. The lead goes either way, and says truthfully whether the box was ticked. */
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

process.env.NEXT_PUBLIC_TTR_SITE_KEY = "test-site-key";
const { POST } = await import("../app/api/lead/route.ts");
const { TEXTING_CONSENT, TEXTING_PRIVACY, textingTerms } = await import("../lib/texting.ts");
const { legalPages } = await import("../lib/data/legal.ts");
const { fallbackSettings } = await import("../lib/data/site.ts");

const quick = { form: "quick", name: "TTR TEST Unit", phone: "(555) 555-0100", address: "1 Test St", issue: "TEST | burst pipe", website_url: "", page_url: "http://localhost/", utm_source: "google", gclid: "abc" };
const plain = { name: quick.name, phone: quick.phone, address: quick.address, issue: quick.issue };
let ip = 0;
const send = (body: Record<string, unknown>, json = true) =>
  POST(
    new Request("http://localhost/api/lead/", {
      method: "POST",
      headers: { "content-type": json ? "application/json" : "application/x-www-form-urlencoded", host: "localhost", referer: "http://localhost/", "x-real-ip": `10.1.0.${++ip}` },
      body: json ? JSON.stringify({ elapsed_ms: 6000, ...body }) : new URLSearchParams(body as Record<string, string>),
    }),
  );

const realFetch = globalThis.fetch;
const realError = console.error;
let got: URLSearchParams[] = [];
beforeEach(() => {
  got = [];
  console.error = () => {};
  globalThis.fetch = (async (_url: string | URL, init?: RequestInit) => {
    got.push(new URLSearchParams(String(init?.body)));
    return new Response(null, { status: 200 });
  }) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

const texting = () => ({ says: got[0].get("f_sms_consent"), words: got[0].get("f_sms_consent_text") });

test("box ticked: the lead says yes, with the words that were agreed to", async () => {
  assert.equal((await send({ ...quick, sms_consent: true })).status, 200);
  assert.deepEqual(texting(), { says: "yes", words: TEXTING_CONSENT });
});

test("box left empty: the lead still goes, whole, and says no", async () => {
  assert.equal((await send({ ...quick, sms_consent: false })).status, 200);
  assert.deepEqual(texting(), { says: "no", words: null });
  const sent = Object.fromEntries([...got[0]].filter(([k]) => k.startsWith("f_")));
  assert.deepEqual(sent, { f_name: quick.name, f_phone: quick.phone, f_address: quick.address, f_message: quick.issue, f_form: "Request Immediate Help", f_sms_consent: "no", f_utm_source: "google", f_gclid: "abc" });
});

test("only a real tick is a yes: the old box, which covered calls and email too, and odd values say no", async () => {
  for (const extra of [{ consent: true }, { sms_consent: "true" }, { sms_consent: 1 }, {}]) {
    got = [];
    assert.equal((await send({ ...quick, ...extra })).status, 200);
    assert.deepEqual(texting(), { says: "no", words: null });
  }
});

test("without JavaScript (a plain form post): the same yes and no", async () => {
  const yes = await send({ ...plain, sms_consent: "yes" }, false);
  assert.equal(yes.headers.get("location"), "/?sent=1#help");
  assert.equal(texting().says, "yes");
  got = [];
  const no = await send(plain, false);
  assert.equal(no.headers.get("location"), "/?sent=1#help");
  assert.equal(texting().says, "no");
});

test("a blog comment has no texting box, so it says nothing about texts", async () => {
  await send({ form: "comment", name: "TTR TEST Unit", email: "unit@example.test", message: "TEST | comment", sms_consent: true });
  assert.equal(got[0].get("f_form"), "Blog comment");
  assert.deepEqual(texting(), { says: null, words: null });
});

test("the privacy policy and the terms show the texting words, and the phrases carriers look for are there", () => {
  const text = (slug: string) => JSON.stringify(legalPages.find((l) => l.slug === slug)!.body(fallbackSettings));
  assert.ok(text("privacy").includes(TEXTING_PRIVACY));
  assert.ok(text("terms").includes(textingTerms(fallbackSettings.phone)));
  for (const words of [TEXTING_CONSENT, TEXTING_PRIVACY, textingTerms(fallbackSettings.phone)])
    for (const phrase of ["Water Damage Pro", "Message frequency varies", "Message and data rates may apply", "STOP", "HELP"]) assert.ok(words.includes(phrase), `"${phrase}" is missing: ${words}`);
});
