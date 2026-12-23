/** `npm test`: the lead form's handler (app/api/lead/route.ts) counts a lead as sent only when TTR OS answers 2xx. */
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

process.env.NEXT_PUBLIC_TTR_SITE_KEY = "test-site-key";
const { POST } = await import("../app/api/lead/route.ts");

const visitor = { name: "TTR TEST Unit", phone: "(555) 555-0100", email: "unit@example.test", message: "TEST | unit test" };
let ip = 0;
const lead = () =>
  new Request("http://localhost/api/lead/", {
    method: "POST",
    // A new address each time, so the handler's per-address limit never interferes.
    headers: { "content-type": "application/json", host: "localhost", "x-real-ip": `10.0.0.${++ip}` },
    body: JSON.stringify({ form: "message", ...visitor, consent: true, website_url: "", elapsed_ms: 6000, page_url: "http://localhost/contact/" }),
  });

const realFetch = globalThis.fetch;
const realError = console.error;
let logged: string[] = [];
let forwarded: string[] = [];
const answer = (status: number) => {
  globalThis.fetch = (async (url: string | URL) => {
    forwarded.push(String(url));
    return new Response(null, { status });
  }) as typeof fetch;
};
beforeEach(() => {
  logged = [];
  forwarded = [];
  console.error = (...a: unknown[]) => void logged.push(a.map(String).join(" "));
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

const noVisitorData = () => {
  for (const line of logged) for (const v of Object.values(visitor)) assert.ok(!line.includes(v), `log line holds visitor data: ${line}`);
};

test("2xx from TTR OS: the visitor is told it was sent", async () => {
  answer(200);
  const res = await POST(lead());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, delivered: true });
  assert.equal(forwarded.length, 1);
  assert.match(forwarded[0], /\/api\/site\/form$/);
  // Without TTR_FORM_SECRET the send is unsigned and says so once; nothing about a lost lead.
  assert.equal(logged.filter((l) => !l.includes("TTR_FORM_SECRET is not set")).length, 0);
});

for (const status of [403, 404, 422, 500]) {
  test(`${status} from TTR OS: not counted as sent, logged without the visitor's data, visitor asked to call`, async () => {
    answer(status);
    const res = await POST(lead());
    assert.equal(res.status, 502);
    const body = await res.json();
    assert.equal(body.ok, false);
    assert.equal(body.error, "We could not send your request. Please call us instead.");
    assert.equal(logged.length, 1);
    assert.match(logged[0], new RegExp(`answered ${status} for /api/site/form`));
    noVisitorData();
  });
}

test("TTR OS unreachable: not counted as sent, logged, visitor asked to call", async () => {
  globalThis.fetch = (async () => {
    throw new TypeError("fetch failed");
  }) as typeof fetch;
  const res = await POST(lead());
  assert.equal(res.status, 502);
  assert.match(logged[0], /could not be reached at \/api\/site\/form \(TypeError\)/);
  noVisitorData();
});

test("without JavaScript (a plain form post), a refused lead goes back to the page with ?error=1", async () => {
  answer(403);
  const req = new Request("http://localhost/api/lead/", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", host: "localhost", referer: "http://localhost/contact/", "x-real-ip": "10.0.1.1" },
    body: new URLSearchParams({ form: "message", ...visitor, consent: "yes", elapsed_ms: "6000" }),
  });
  const res = await POST(req);
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("location"), "/contact/?error=1#help");
});
