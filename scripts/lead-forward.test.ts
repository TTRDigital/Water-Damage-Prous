/**
 * `npm test`: the signed forward to TTR OS (lib/lead-forward.ts, app/api/lead/route.ts), checked with a verifier
 * written from TTR OS's rules for signatureOk (lib/connectors/form-guard.ts in ttr-portal, as specified on
 * TTR-4129/TTR-4130: hex HMAC-SHA256 of the raw body with the form secret, ttr_ts within 5 minutes; ttr_bot "bot"
 * is refused, and "unknown" (BotID could not run) is taken as an unverified lead). The portal's own code is not in
 * this repository, so this mirrors its rules. It is stricter than the portal in one place: the portal lets a send
 * without ttr_ms through (no "no_timing" refusal), so a no-JavaScript post is never refused for its missing timing.
 */
import assert from "node:assert/strict";
import { createHmac, timingSafeEqual } from "node:crypto";
import { afterEach, test } from "node:test";
import { readAnswer, signature, signedBody, verdict, type Guard } from "../lib/lead-forward.ts";

const SECRET = "test-form-secret";
const FIVE_MIN = 5 * 60 * 1000;

/** TTR OS's checks on a signed send, as specified. */
function signatureOk(raw: string, sig: string | null, secret: string, now: number): { ok: boolean; reason?: string; unverified?: boolean } {
  const want = createHmac("sha256", secret).update(raw, "utf8").digest("hex");
  if (!sig || sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return { ok: false, reason: "signature" };
  const f = new URLSearchParams(raw);
  const ts = Number(f.get("ttr_ts"));
  if (!Number.isFinite(ts) || Math.abs(now - ts) > FIVE_MIN) return { ok: false, reason: "stale" };
  const bot = f.get("ttr_bot");
  if (bot !== "human" && bot !== "unknown") return { ok: false, reason: "botid" };
  if (f.get("ttr_hp")) return { ok: false, reason: "honeypot" };
  const ms = f.get("ttr_ms");
  if (ms === null) return { ok: false, reason: "no_timing" };
  if (Number(ms) < 3000) return { ok: false, reason: "too_fast" };
  return bot === "unknown" ? { ok: true, unverified: true } : { ok: true };
}

const base = () => new URLSearchParams({ k: "site-key", p: "/contact/", r: "", u: "https://waterdamageprous.com/contact/", f_name: "TTR TEST Unit", f_message: "TEST | unit" });
const now = 1_800_000_000_000;
const human: Guard = { bot: "human", ip: "203.0.113.7", ms: 6000, hp: "", now };

test("a good signature on the exact body passes", () => {
  const raw = signedBody(base(), human);
  assert.match(signature(raw, SECRET), /^[0-9a-f]{64}$/);
  assert.deepEqual(signatureOk(raw, signature(raw, SECRET), SECRET, now), { ok: true });
  for (const k of ["ttr_ms", "ttr_hp", "ttr_bot", "ttr_ip", "ttr_ts"]) assert.ok(new URLSearchParams(raw).has(k), k);
});

test("a bad signature is refused: wrong secret, or the body changed after signing", () => {
  const raw = signedBody(base(), human);
  assert.equal(signatureOk(raw, signature(raw, "other-secret"), SECRET, now).reason, "signature");
  assert.equal(signatureOk(raw + "&f_x=1", signature(raw, SECRET), SECRET, now).reason, "signature");
  assert.equal(signatureOk(raw, null, SECRET, now).reason, "signature");
});

test("a clock skew over 5 minutes is refused, within it passes", () => {
  const raw = signedBody(base(), human);
  assert.equal(signatureOk(raw, signature(raw, SECRET), SECRET, now + FIVE_MIN + 1).reason, "stale");
  assert.equal(signatureOk(raw, signature(raw, SECRET), SECRET, now - FIVE_MIN - 1).reason, "stale");
  assert.equal(signatureOk(raw, signature(raw, SECRET), SECRET, now + FIVE_MIN - 1).ok, true);
});

test("ttr_bot: bot is refused (botid), unknown passes as unverified; honeypot and timing are refused", () => {
  const sign = (g: Partial<Guard>) => {
    const raw = signedBody(base(), { ...human, ...g });
    return signatureOk(raw, signature(raw, SECRET), SECRET, now).reason;
  };
  assert.equal(sign({ bot: "bot" }), "botid");
  const raw = signedBody(base(), { ...human, bot: "unknown" });
  assert.deepEqual(signatureOk(raw, signature(raw, SECRET), SECRET, now), { ok: true, unverified: true });
  assert.equal(sign({ hp: "filled" }), "honeypot");
  assert.equal(sign({ ms: 1200 }), "too_fast");
  assert.equal(sign({ ms: undefined }), "no_timing");
});

test("verdict: only a real BotID bot verdict is \"bot\"; BotID not run (blocked script, no JavaScript) is \"unknown\"", () => {
  assert.equal(verdict(false), "unknown", "no x-is-human mark: blocked script or plain post");
  assert.equal(verdict(false, { isHuman: false, isBot: true }), "unknown", "without the mark a verdict is not trusted");
  assert.equal(verdict(true, { isHuman: true, isBot: false }), "human");
  assert.equal(verdict(true, { isHuman: false, isBot: true }), "bot");
  assert.equal(verdict(true, { isHuman: false, isBot: false }), "unknown");
});

test("answer handling: signed, only 200 with ok=true is delivered", () => {
  assert.deepEqual(readAnswer(200, { ok: true, outcome: "lead" }, true), { delivered: true });
  assert.deepEqual(readAnswer(200, { ok: true, outcome: "not_customer" }, true), { delivered: true });
  const refused = readAnswer(200, { ok: false, outcome: "refused", reason: "too_fast" }, true);
  assert.equal(refused.delivered, false);
  assert.equal(refused.log, "[lead] TTR OS answered 200 (outcome refused, reason too_fast) for /api/site/form: lead not delivered.");
  assert.equal(readAnswer(401, { ok: false }, true).log, "[lead] TTR OS answered 401 for /api/site/form: lead not delivered.");
  assert.equal(readAnswer(500, { ok: false, outcome: "error" }, true).delivered, false);
  assert.equal(readAnswer(204, null, true).delivered, false, "a signed send answered 204 is not proof");
  // Odd values in outcome or reason never reach the log.
  assert.equal(readAnswer(200, { ok: false, outcome: "refused", reason: "Jane <jane@x.com>" }, true).log, "[lead] TTR OS answered 200 (outcome refused) for /api/site/form: lead not delivered.");
});

test("answer handling: unsigned (no secret yet), any 2xx is delivered", () => {
  assert.equal(readAnswer(204, null, false).delivered, true);
  assert.equal(readAnswer(403, null, false).delivered, false);
});

/* The route, end to end, with the secret set. Outside Vercel production checkBotId() answers "human" (BotID's
   development bypass), so the bot verdict itself can only be seen on a Vercel deployment. */
const realFetch = globalThis.fetch;
const realError = console.error;
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
  delete process.env.TTR_FORM_SECRET;
});

test("route: with TTR_FORM_SECRET the forward is signed and only ok=true counts", async () => {
  process.env.NEXT_PUBLIC_TTR_SITE_KEY = "test-site-key";
  process.env.TTR_FORM_SECRET = SECRET;
  const { POST } = await import("../app/api/lead/route.ts");
  const logged: string[] = [];
  console.error = (...a: unknown[]) => void logged.push(a.map(String).join(" "));
  const sent: { raw: string; sig: string | null }[] = [];
  const answerWith = (status: number, json: unknown) => {
    globalThis.fetch = (async (_url: string | URL, init?: RequestInit) => {
      const h = new Headers(init?.headers);
      sent.push({ raw: String(init?.body), sig: h.get("x-ttr-signature") });
      return new Response(JSON.stringify(json), { status, headers: { "content-type": "application/json" } });
    }) as typeof fetch;
  };
  let ip = 50;
  const lead = () =>
    POST(
      new Request("http://localhost/api/lead/", {
        method: "POST",
        // x-is-human: the mark BotID's script adds in the browser (here BotID's development bypass answers "human").
        headers: { "content-type": "application/json", host: "localhost", "x-real-ip": `10.9.0.${++ip}`, "x-is-human": "{}" },
        body: JSON.stringify({ form: "message", name: "TTR TEST Unit", phone: "(555) 555-0100", email: "unit@example.test", message: "TEST | unit", consent: true, website_url: "", elapsed_ms: 6100 }),
      }),
    );

  answerWith(200, { ok: true, outcome: "lead" });
  let res = await lead();
  assert.equal(res.status, 200);
  const { raw, sig } = sent[0];
  assert.deepEqual(signatureOk(raw, sig, SECRET, Date.now()), { ok: true });
  const f = new URLSearchParams(raw);
  assert.equal(f.get("ttr_bot"), "human");
  assert.equal(f.get("ttr_ms"), "6100");
  assert.equal(f.get("ttr_ip"), "10.9.0.51");
  assert.equal(f.get("f_name"), "TTR TEST Unit");

  answerWith(200, { ok: false, outcome: "refused", reason: "rate_limit" });
  res = await lead();
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, "We could not send your request. Please call us instead.");
  assert.ok(logged.some((l) => l.includes("outcome refused, reason rate_limit")));
  for (const l of logged) for (const v of ["TTR TEST Unit", "(555) 555-0100", "unit@example.test", "TEST | unit"]) assert.ok(!l.includes(v), l);
  assert.ok(!logged.some((l) => l.includes("TTR_FORM_SECRET is not set")));

  // BotID's script blocked: the request carries no mark, so it goes as "unknown", never "bot".
  answerWith(200, { ok: true, outcome: "lead" });
  sent.length = 0;
  res = await POST(
    new Request("http://localhost/api/lead/", {
      method: "POST",
      headers: { "content-type": "application/json", host: "localhost", "x-real-ip": "10.9.1.1" },
      body: JSON.stringify({ form: "message", name: "TTR TEST Unit", phone: "(555) 555-0100", email: "", message: "TEST | unit", consent: true, website_url: "", elapsed_ms: 7000 }),
    }),
  );
  assert.equal(res.status, 200);
  assert.equal(new URLSearchParams(sent[0].raw).get("ttr_bot"), "unknown");
  assert.equal(signatureOk(sent[0].raw, sent[0].sig, SECRET, Date.now()).unverified, true);

  // A plain form post (no JavaScript, or the form's fallback with its hidden fields): "unknown", timing kept, back to the page.
  for (const [label, extra] of [
    ["fallback with timing", { elapsed_ms: "8200", page_url: "http://localhost/contact/" }],
    ["no JavaScript", {}],
  ] as const) {
    sent.length = 0;
    res = await POST(
      new Request("http://localhost/api/lead/", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", host: "localhost", referer: "http://localhost/contact/", "x-real-ip": `10.9.2.${label.length}` },
        body: new URLSearchParams({ name: "TTR TEST Unit", phone: "(555) 555-0100", email: "", message: "TEST | unit", consent: "yes", website_url: "", ...extra }),
      }),
    );
    assert.equal(res.status, 303, label);
    assert.equal(res.headers.get("location"), "/contact/?sent=1#help", label);
    const f = new URLSearchParams(sent[0].raw);
    assert.equal(f.get("ttr_bot"), "unknown", label);
    assert.equal(f.get("ttr_ms"), "elapsed_ms" in extra ? "8200" : null, label);
  }
});
