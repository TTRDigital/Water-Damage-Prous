import { isPreview } from "@/lib/preview";

/** TTR OS's client editing bar ("Edit this page" and the notes chat). */
export const REVIEW_BAR_SRC = "https://ttr-portal.vercel.app/api/site/notes/bar";

/**
 * Loads TTR OS's client editing bar on review links only (TTR-3355): when draft mode is on (a TTR OS
 * review link goes through /api/preview, which turns it on, on the production domain) or on a Vercel
 * preview build. Normal visitors get nothing.
 */
export async function ReviewBar() {
  const show = process.env.VERCEL_ENV === "preview" || (await isPreview());
  return show ? <script defer src={REVIEW_BAR_SRC} /> : null;
}
