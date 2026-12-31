/* eslint-disable @next/next/no-img-element -- the old site's own <picture> markup, files served as they are */
import Image from "next/image";
import { preload } from "react-dom";
import type { Img } from "@/lib/types";
import { ttrAttr } from "@/lib/photo-swaps";

/**
 * A content photo. Built-in photos print the old site's markup exactly (a WebP <source> and the
 * JPG <img> with its srcset, sizes and loading hints, files in /images/uploads). A photo replaced
 * in Sanity has no such markup and goes through next/image (Sanity's CDN sizes it); the page's
 * first large photo (the hero) is then preloaded from <head> with high fetch priority, through
 * this site's own address.
 */
export function Photo({ img, sizes, hero = false, className }: { img: Img; sizes: string; hero?: boolean; className?: string }) {
  const p = img.picture;
  if (p) {
    // The hero is the page's LCP image: preload the same file the <picture> picks (WebP when there is one),
    // from <head>, so it starts before the stylesheets and fonts.
    if (hero) {
      preload(img.src, {
        as: "image",
        fetchPriority: "high",
        imageSrcSet: p.webp ?? p.srcset,
        imageSizes: p.webp ? p.webpSizes : p.sizes,
        type: p.webp ? "image/webp" : undefined,
      });
    }
    const el = (
      <img
        alt={img.alt}
        className={className}
        style={img.pos ? { objectPosition: img.pos } : undefined}
        decoding={p.decoding}
        fetchPriority={p.fetchPriority}
        height={img.height}
        loading={p.loading}
        sizes={p.sizes}
        src={img.src}
        srcSet={p.srcset}
        width={img.width}
        {...ttrAttr(img)}
      />
    );
    if (!p.webp) return el;
    return (
      <picture>
        <source sizes={p.webpSizes} srcSet={p.webp} type="image/webp" />
        {el}
      </picture>
    );
  }
  // The hero is the page's largest paint: a Sanity photo there is fetched through this site's own address
  // (lib/image-loader.ts, next.config.ts), on the connection the page already has open.
  const src = hero && img.src.startsWith("https://cdn.sanity.io/") ? img.src.replace("https://cdn.sanity.io/", "/sanity-cdn/") : img.src;
  return (
    <Image
      src={src}
      alt={img.alt}
      width={img.width}
      height={img.height}
      sizes={sizes}
      className={className}
      style={img.pos ? { objectPosition: img.pos } : undefined}
      preload={hero}
      loading={hero ? undefined : "lazy"}
      fetchPriority={hero ? "high" : undefined}
      decoding="async"
      {...ttrAttr(img)}
    />
  );
}
