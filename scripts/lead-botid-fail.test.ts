/**
 * `npm test`: a failed or slow BotID check never stops a lead (lib/lead-forward.ts safeVerdict, lib/time-limit.ts within).
 * The route test runs as on Vercel production (NODE_ENV=production) with no Vercel OIDC token, where BotID's
 * checkBotId() throws; Node runs each test file on its own, so this setting stays in this file.
 */
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { BOT_CHECK_MS, safeVerdict } from "../lib/lead-forward.ts";
import { within } from "../lib/time-limit.ts";

const never = () => new Promise<never>(() => {});

test("within: a promise that never settles is given up after the time limit", async () => {
  const t0 = Date.now();
  await assert.rejects(within(never(), 50), { name: "TimeoutError" });
  assert.ok(Date.now() - t0 >= 45);
  assert.equal(await within(Promise.resolve("ok"), 50), "ok");
  await assert.rejects(within(Promise.reject(new TypeError("Failed to fetch")), 50), { name: "TypeError" });
});

test("safeVerdict: a throwing or hanging BotID check gives unknown, never an error", async () => {
  assert.deepEqual(await safeVerdict(true, async () => ({ isHuman: true, isBot: false })), { bot: "human" });
  assert.deepEqual(await safeVerdict(true, async () => ({ isHuman: false, isBot: true })), { bot: "bot" });
  assert.deepEqual(await safeVerdict(false, never), { bot: "unknown" });
  const thrown = await safeVerdict(true, async () => {
    throw new Error("The 'x-vercel-oidc-token' header is missing from the request.");
  });
  assert.deepEqual(thrown, { bot: "unknown", error: "Error" });
  const hung = await safeVerdict(true, never, 30);
  assert.deepEqual(hung, { bot: "unknown", error: "TimeoutError" });
  assert.equal(BOT_CHECK_MS, 3000);
});

test("route: with the secret set and BotID's check throwing (no OIDC token), the lead still goes, signed, as unknown", async () => {
  const SECRET = "test-form-secret";
  (process.env as Record<string, string>).NODE_ENV = "production";
  process.env.NEXT_PUBLIC_TTR_SITE_KEY = "test-site-key";
  process.env.TTR_FORM_SECRET = SECRET;
  delete process.env.VERCEL_OIDC_TOKEN;
  const { POST } = await import("../app/api/lead/route.ts");
  const logged: string[] = [];
  const realError = console.error;
  const realFetch = globalThis.fetch;
  console.error = (...a: unknown[]) => void logged.push(a.map(String).join(" "));
  const sent: { url: string; raw: string; sig: string | null }[] = [];
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    sent.push({ url: String(url), raw: String(init?.body), sig: new Headers(init?.headers).get("x-ttr-signature") });
    return Response.json({ ok: true, outcome: "lead", reason: null });
  }) as typeof fetch;
  try {
    const res = await POST(
      new Request("https://waterdamageprous.com/api/lead/", {
        method: "POST",
        headers: { "content-type": "application/json", host: "waterdamageprous.com", "x-real-ip": "10.8.0.1", "x-is-human": "{}" },
        body: JSON.stringify({ form: "message", name: "TTR TEST Unit", phone: "(555) 555-0100", email: "unit@example.test", message: "TEST | unit", consent: true, website_url: "", elapsed_ms: 6100 }),
      }),
    );
    assert.equal(res.status, 200);
    const forwards = sent.filter((s) => s.url.endsWith("/api/site/form"));
    assert.equal(forwards.length, 1, "the lead reached TTR OS once");
    const f = new URLSearchParams(forwards[0].raw);
    assert.equal(f.get("ttr_bot"), "unknown");
    assert.equal(forwards[0].sig, createHmac("sha256", SECRET).update(forwards[0].raw, "utf8").digest("hex"));
    assert.ok(logged.some((l) => l.includes("BotID's check failed")), logged.join("\n"));
    for (const l of logged) for (const v of ["TTR TEST Unit", "(555) 555-0100", "unit@example.test"]) assert.ok(!l.includes(v), l);
  } finally {
    console.error = realError;
    globalThis.fetch = realFetch;
  }
});
