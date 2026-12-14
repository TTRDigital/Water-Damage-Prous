import type { PageAdditionDoc } from "@/lib/page-addition";

/*
 * Preview-only demo of a TTR OS page addition (TTR-4331), at /addition-preview/ and /addition-preview-empty/ on
 * preview deployments and local builds only (app/(site)/[slug]/page.tsx; 404 on production). Nothing is in Sanity:
 * the addition is given here, on top of the Water Damage Restoration page's own copy.
 */
export const DEMO_BASE = "water-damage-restoration";

const p = (text: string, key: string) => ({ _type: "block" as const, _key: key, style: "normal" as const, markDefs: [], children: [{ _type: "span" as const, _key: `${key}s`, text, marks: [] }] });

/** Everything an addition can carry: a new H1, a new first sentence, a text section and a section with a photo and cards. */
export const demoAddition: PageAdditionDoc = {
  _id: "demo-addition",
  path: `/${DEMO_BASE}/`,
  h1: "Water Damage Restoration (test addition H1)",
  leadSentence: "Test addition: this first sentence comes from a page addition.",
  sections: [
    {
      _key: "t1",
      heading: "Test addition: a text section",
      body: [p("This section comes from a test page addition. It uses the site's own text band, with no new design.", "b1")],
      bullets: ["A first bullet point", "A second bullet point"],
    },
    {
      _key: "t2",
      heading: "Test addition: a section with a photo",
      body: [p("With a photo, an added section uses the site's split block: the text beside the photo.", "b2")],
      image: { src: "/images/uploads/2026/12/wdp-flood-house-800.jpg", alt: "A flooded suburban home surrounded by storm water", width: 800, height: 600 },
      cards: [
        { title: "A card with a link", text: "Cards are part of the section's text.", href: "/water-extraction/" },
        { title: "A card without a link", text: "Shown as a short heading and a line." },
      ],
    },
    { _key: "t3", heading: "", body: [p("Dropped: a section without a heading is never shown.", "b3")] },
  ],
};

/** An addition with nothing approved in it: it must change nothing. */
export const emptyAddition: PageAdditionDoc = {
  _id: "demo-empty",
  path: `/${DEMO_BASE}/`,
  h1: " ",
  intro: [],
  firstSentence: { from: "", to: "" },
  leadSentence: "",
  sections: [{ _key: "e1", heading: "", body: [] }, { _key: "e2", heading: "No text", body: [], bullets: [" "] }],
};
