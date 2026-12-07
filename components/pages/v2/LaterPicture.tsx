"use client";

import { useEffect, useState } from "react";

/**
 * A photo further down a content page (TTR-3659): the page first shows an empty box of the photo's
 * shape, and the photo is put in once the page has loaded, so it never competes with the first
 * screen for the connection. Without JavaScript the <noscript> copy shows it as usual.
 */
export function LaterPicture({ srcSet, sizes, src, alt, width, height, className }: { srcSet: string; sizes: string; src: string; alt: string; width: number; height: number; className?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(true);
    if (document.readyState === "complete") {
      const t = setTimeout(on, 0);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", on, { once: true });
    return () => window.removeEventListener("load", on);
  }, []);
  const img = (
    <picture>
      <source type="image/webp" srcSet={srcSet} sizes={sizes} />
      <img className={className} src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
    </picture>
  );
  if (show) return img;
  return (
    <>
      <span className={`v2-later ${className ?? ""}`.trim()} role="img" aria-label={alt} style={{ display: "block", aspectRatio: `${width} / ${height}` }} />
      <noscript>{img}</noscript>
    </>
  );
}
