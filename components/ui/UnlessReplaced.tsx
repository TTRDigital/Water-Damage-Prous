"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { pageKey } from "@/lib/page-key";

/** Shows its children except on the listed pages (seo/overrides.json holds their structured data). In the server HTML too. */
export function UnlessReplaced({ pages, children }: { pages: string[]; children: ReactNode }) {
  return pages.includes(pageKey(usePathname() ?? "")) ? null : children;
}
