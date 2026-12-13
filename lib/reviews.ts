import "server-only";

/**
 * The business's Google reviews, read from its GoHighLevel Reputation widget page (Site settings → reviewsWidget).
 * That page carries everything the widget shows as JSON (window.__SSR_DATA__): the reviews, the overall rating and
 * count, the AI summary and the "write a review" link. Reading it here lets the Reviews section show the real reviews
 * in the site's own design (no iframe, text in the page). Read at most once an hour.
 *
 * Never throws: returns null on any failure or change in that page, and the section then shows the widget itself.
 */
export type WidgetReview = { id: string; name: string; rating: number; text: string; date: string };
export type WidgetReviews = {
  rating: number;
  total: number;
  title: string;
  basedOn: string;
  reviewsWord: string;
  summaryLabel: string;
  summary: string;
  writeLabel: string;
  writeLink: string;
  moreLabel: string;
  lessLabel: string;
  items: WidgetReview[];
};

type Raw = {
  reviews?: { id?: string; reviewerName?: string; starRating?: number; comment?: string; dateAdded?: string }[];
  aggregateData?: { totalReviews?: number; totalRating?: number };
  templateData?: Record<string, unknown>;
};

const str = (v: unknown, fallback = "") => (typeof v === "string" && v.trim() ? v.trim() : fallback);

export async function getWidgetReviews(widgetUrl?: string): Promise<WidgetReviews | null> {
  if (!widgetUrl?.startsWith("https://reputationhub.site/")) return null;
  try {
    const res = await fetch(widgetUrl, { next: { revalidate: 3600, tags: ["reviews"] }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const html = await res.text();
    const at = html.indexOf("window.__SSR_DATA__");
    if (at < 0) return null;
    const json = html
      .slice(html.indexOf("=", at) + 1, html.indexOf("</script>", at))
      .trim()
      .replace(/;$/, "");
    const d = JSON.parse(json) as Raw;
    const t = d.templateData ?? {};
    // Only the five-star reviews, newest first (the order the widget gives).
    const items = (d.reviews ?? [])
      .filter((r) => r.starRating === 5 && str(r.comment) && str(r.reviewerName))
      .map((r, i) => ({ id: str(r.id, String(i)), name: str(r.reviewerName), rating: 5, text: str(r.comment), date: str(r.dateAdded) }));
    const total = Number(d.aggregateData?.totalReviews);
    const rating = Number(d.aggregateData?.totalRating);
    if (!items.length || !(total > 0) || !(rating > 0)) return null;
    return {
      rating,
      total,
      title: str(t.defaultWidgetTitle),
      basedOn: str(t.basedOnText, "based on"),
      reviewsWord: str(t.reviewsText, "reviews"),
      summaryLabel: str(t.aiSummaryHeader),
      summary: str(t.summary),
      writeLabel: str(t.writeAReviewText),
      writeLink: str(t.locationReviewLink).startsWith("https://") ? str(t.locationReviewLink) : "",
      moreLabel: str(t.showMoreMsg, "More"),
      lessLabel: str(t.showLessMsg, "Less"),
      items,
    };
  } catch {
    return null;
  }
}
