/*
 * next/image loader (kept from the static export, so the old markup is unchanged). Only photos replaced in
 * Sanity go through next/image (the built-in photos print the old site's own <picture> markup,
 * components/ui/Photo.tsx): Sanity's image CDN resizes them. Anything else is served as it is.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://cdn.sanity.io/")) {
    const sep = src.includes("?") ? "&" : "?";
    return `${src}${sep}w=${width}&q=${quality || 75}&fit=max&auto=format`;
  }
  // The home hero when it is a Sanity photo (components/ui/Photo.tsx): the same CDN file through this site's own address
  // (next.config.ts rewrites /sanity-cdn/ to cdn.sanity.io), so the first screen's photo needs no second connection.
  // One fixed format (WebP), so a cache between can never hand a browser a format it can't show.
  if (src.startsWith("/sanity-cdn/")) {
    const sep = src.includes("?") ? "&" : "?";
    return `${src}${sep}w=${width}&q=${quality || 75}&fit=max&fm=webp`;
  }
  // The #w fragment only tells next/image the width was handled (fragments are not sent to the server).
  return `${src}#w${width}`;
}
