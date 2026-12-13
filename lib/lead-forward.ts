import { createHmac } from "node:crypto";
import { within } from "./time-limit.ts";

/*
 * The signed forward of a lead to TTR OS (TTR-4129 contract, TTR-4130 endpoint): POST /api/site/form,
 * form-encoded, with the visitor's bot verdict, IP and timing, signed with the client's form secret
 * (TTR_FORM_SECRET, server only). TTR OS trusts ttr_bot and ttr_ip only when the signature is right and
 * ttr_ts is within 5 minutes, and answers JSON { ok, outcome, reason }.
 * Kept apart from the route so it can be tested without Vercel (scripts/lead-forward.test.ts).
 */

export type Guard = {
  /**
   * Vercel BotID's verdict for this request: "human" or "bot", or "unknown" when BotID could not run (its script was
   * blocked, or the form was posted without JavaScript). TTR OS takes "unknown" as an unverified lead, never as a bot.
   */
  bot: Verdict;
  /** The visitor's IP. */
  ip: string;
  /** Milliseconds from the first touch of the form to the send; undefined when the form did not send it. */
  ms?: number;
  /** The honeypot field; must be empty. */
  hp: string;
  /** Epoch milliseconds now (a parameter so tests can fix it). */
  now?: number;
};

export type Verdict = "human" | "bot" | "unknown";

/**
 * ttr_bot from BotID. `ran` is whether the browser's BotID marked the request (its x-is-human header). Only a real
 * BotID bot verdict is "bot"; no mark, or an unclear answer, is "unknown", so a real visitor is never sent as a bot.
 */
export function verdict(ran: boolean, check?: { isHuman: boolean; isBot: boolean }): Verdict {
  if (!ran || !check) return "unknown";
  if (check.isBot) return "bot";
  return check.isHuman ? "human" : "unknown";
}

/** How long the route waits for BotID's server check before sending the lead as "unknown". */
export const BOT_CHECK_MS = 3000;

/**
 * The verdict, never an error: BotID's server check can throw (no Vercel OIDC token, its API failing or answering
 * something else) or hang (its request has no time limit). Either way the lead still goes, as "unknown", which TTR OS
 * keeps as an unverified lead. `error` names what went wrong, for the log (never the visitor's details).
 */
export async function safeVerdict(
  ran: boolean,
  check: () => Promise<{ isHuman: boolean; isBot: boolean }>,
  ms = BOT_CHECK_MS,
): Promise<{ bot: Verdict; error?: string }> {
  if (!ran) return { bot: "unknown" };
  try {
    return { bot: verdict(true, await within(check(), ms)) };
  } catch (e) {
    return { bot: "unknown", error: e instanceof Error ? e.name : "error" };
  }
}

/** Adds the ttr_* fields to the tracker-style body (k, p, r, u, f_*). Returns the exact string to send and sign. */
export function signedBody(base: URLSearchParams, g: Guard): string {
  const body = new URLSearchParams(base);
  if (g.ms !== undefined && Number.isFinite(g.ms)) body.set("ttr_ms", String(Math.max(0, Math.round(g.ms))));
  body.set("ttr_hp", g.hp);
  body.set("ttr_bot", g.bot);
  body.set("ttr_ip", g.ip);
  body.set("ttr_ts", String(g.now ?? Date.now()));
  return body.toString();
}

/** x-ttr-signature: lowercase hex HMAC-SHA256 of the raw body (utf8), keyed with the form secret. */
export function signature(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

const word = (v: unknown) => (typeof v === "string" && /^[a-z0-9_]{1,40}$/i.test(v) ? v : undefined);

/**
 * What TTR OS's answer means for the visitor. A signed send: only 200 with ok=true (outcome lead or
 * not_customer) is delivered. An unsigned send (no form secret yet): any 2xx. Otherwise `log` says why,
 * with the status, outcome and reason only, never the visitor's details.
 */
export function readAnswer(status: number, json: unknown, signed: boolean): { delivered: boolean; log?: string } {
  const j = json && typeof json === "object" ? (json as Record<string, unknown>) : {};
  const outcome = word(j.outcome);
  const reason = word(j.reason);
  const delivered = signed ? status === 200 && j.ok === true : status >= 200 && status < 300;
  if (delivered) return { delivered };
  const why = [outcome && `outcome ${outcome}`, reason && `reason ${reason}`].filter(Boolean).join(", ");
  return { delivered, log: `[lead] TTR OS answered ${status}${why ? ` (${why})` : ""} for /api/site/form: lead not delivered.` };
}
