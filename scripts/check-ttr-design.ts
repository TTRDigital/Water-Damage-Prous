/**
 * Checks TTR OS's design mark against a running copy of the site (local `next start` or a Vercel preview):
 * - the old site's built-in posts without ttrDesign "v2" keep the old post template and carry no data-ttr-design;
 * - the home page and a service page carry no data-ttr-design;
 * - every page the TTR OS template renders (published TTR OS pages and posts) carries data-ttr-design="wdp-v2".
 *
 *   npm run check-ttr-design -- http://localhost:3000
 *   npm run check-ttr-design -- https://<preview host>
 *
 * The first two lists are fixed; the TTR OS pages are read from Sanity (published, read only).
 */
import { fallbackPosts } from "../lib/data/posts.ts";

const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const MARK = 'data-ttr-design="wdp-v2"';
const { dataset, projectId, apiVersion } = await import("../sanity/env.ts");

async function html(path: string): Promise<string> {
  const r = await fetch(`${base}${path}`, { redirect: "follow" });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.text();
}

async function sanity<T>(query: string): Promise<T> {
  const u = new URL(`https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`);
  u.searchParams.set("query", query);
  u.searchParams.set("perspective", "published");
  const r = await fetch(u);
  if (!r.ok) throw new Error(`Sanity: HTTP ${r.status}`);
  return ((await r.json()) as { result: T }).result;
}

const marked = await sanity<string[]>(`*[_type == "post" && ttrDesign == "v2"].slug.current`);
const isOld = (slug: string) => fallbackPosts.some((p) => p.slug === slug);
const ttrPages = (await sanity<string[]>(`*[_type in ["contentPage", "post"] && defined(slug.current)].slug.current`)).filter((slug) => !isOld(slug));

let failed = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) failed++;
};

for (const p of fallbackPosts) {
  const h = await html(`/${p.slug}/`);
  if (marked.includes(p.slug)) {
    check(h.includes(MARK), `/${p.slug}/ (ttrDesign v2) has the mark`);
    continue;
  }
  check(!h.includes("data-ttr-design"), `/${p.slug}/ (old post) has no mark`);
  check(h.includes('class="entry-title"'), `/${p.slug}/ (old post) keeps the old post template`);
}
for (const path of ["/", "/water-damage-restoration/"]) check(!(await html(path)).includes("data-ttr-design"), `${path} has no mark`);
for (const slug of new Set(ttrPages)) check((await html(`/${slug}/`)).includes(MARK), `/${slug}/ (TTR OS template) has the mark`);

if (failed) {
  console.error(`${failed} check(s) failed.`);
  process.exit(1);
}
console.log("All checks passed.");
