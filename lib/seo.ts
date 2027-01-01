import type { Metadata } from "next";
import type { Img, Seo } from "@/lib/types";
import { overrideFor } from "@/lib/seo-overrides";

const SITE_NAME = "Water Damage Pro";
const DEFAULT_IMAGE: Img = { src: "/images/uploads/2026/07/hero-flood-1448.jpg", alt: "A flooded suburban home surrounded by storm water", width: 1448, height: 1086 };

/**
 * One place for title, description, canonical, Open Graph and Twitter tags. Titles are used as written (same as the old site).
 * What seo/overrides.json holds for the page wins over the page's own (empty file: nothing changes).
 */
export function pageMetadata(own: Seo, path: string, fallbackImage?: Img): Metadata {
  const override = overrideFor(path);
  const seo: Seo = { ...own, title: override.title || own.title, description: override.description || own.description };
  const canonical = override.canonical || path;
  const shown = seo.image ?? fallbackImage ?? DEFAULT_IMAGE;
  // The share tags keep the live site's image: a photo that replaced a media-library file (lib/photos.ts) shares
  // that file, so every SEO field stays as it was.
  const image: Img = shown.was && shown.wasSize ? { ...shown, src: `/images/uploads/2026/07/${shown.was}`, width: shown.wasSize[0], height: shown.wasSize[1] } : shown;
  const og = { url: image.src, width: image.width, height: image.height, alt: image.alt };
  return {
    title: { absolute: seo.title },
    description: seo.description || undefined,
    alternates: { canonical },
    robots: seo.noIndex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: canonical, title: seo.title, description: seo.description || undefined, images: [og] },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description || undefined, images: [image.src] },
  };
}
