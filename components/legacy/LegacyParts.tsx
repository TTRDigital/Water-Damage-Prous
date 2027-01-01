"use client";

import { legacyFooter, legacyHeader } from "@/lib/data/legacy";

/*
 * The old template's header and footer (lib/data/legacy.ts). Client components on purpose: Next.js puts the
 * "not found" page, which uses this template, into the page data of every page, twice. As server components their
 * whole HTML went with it, so the text of every page held this footer two times in a row (TTR-3973). Now only
 * their names do. The server still draws them, so nothing changes on the pages that show them.
 */

export function LegacyHeader() {
  return <div className={legacyHeader.className} dangerouslySetInnerHTML={{ __html: legacyHeader.html }} />;
}

export function LegacyFooter() {
  const { class: className, ...attrs } = legacyFooter.attrs;
  return <footer {...attrs} className={className} dangerouslySetInnerHTML={{ __html: legacyFooter.html }} />;
}
