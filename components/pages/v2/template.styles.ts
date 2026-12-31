import { minifyCss } from "./shared";

/*
 * Extra styles for the TTR OS content page template (TTR-3659), printed only by ContentPageView, so the
 * site's other pages keep exactly the CSS they have. Everything else is the service pages' own wdp-* styles.
 */
export const templateCss = minifyCss(`
/*
 * Those pages' text as the service pages' section bands (components/pages/ContentPageView.tsx): the
 * h2 is the design's centered section heading, the text sits in a readable column under it, and the
 * bands alternate white and the design's grey. Colors and fonts are the design's own.
 */
.wdp-cband {
  background: #fff;
}
.wdp-cband--paper {
  background: var(--wdp-paper);
}
.wdp-cband__col.wdp-text__body {
  max-width: 760px;
  margin-inline: auto;
  font-size: 17px;
  line-height: 1.7;
}
.wdp-cband--lead .wdp-cband__col.wdp-text__body {
  font-size: 18px;
  color: var(--wdp-ink);
}
/*
 * Their FAQ: the service pages' FAQ band and accordion. The old kit's red button style is taken off
 * the questions here, so they show as the design's white question cards and wrap on phones.
 */
.wdp-cfaq .wdp-cband__col {
  margin-bottom: 24px;
}
.wdp-cfaq .wdp-cfaq__after {
  margin: 24px auto 0;
}
.wdp-cfaq .wdp-qa__q,
.wdp-cfaq .wdp-qa__q:hover,
.wdp-cfaq .wdp-qa__q:focus {
  padding: 19px 22px;
  background: transparent;
  color: var(--wdp-ink);
  border-radius: 0;
  font-size: 16px;
  line-height: 1.4;
  letter-spacing: normal;
  text-transform: none;
  white-space: normal;
}
.wdp-cfaq .wdp-qa__q:focus-visible {
  outline: 2px solid var(--wdp-red);
  outline-offset: -2px;
}
.wdp-cfaq .wdp-qa__a > div {
  padding: 0 22px 20px;
  font-size: 15.5px;
}
/* Their form: no star rating line (these pages show no rating). */
/*
 * The hero's "Get Help Now" glass button: white text on the dark photo, as wdp.css means it. On the live
 * service pages the old kit's ".kit a" colour wins and prints it dark (a known quirk kept there); these
 * pages show it readable.
 */
.kit .wdp-phero .wdp-btn--ghost,
.kit .wdp-phero .wdp-btn--ghost:hover {
  color: #fff;
}
.wdp-cpage-form .wdp-form__rating {
  display: none;
}
/*
 * The form's send button and the reviews' "Write a review" button are the site's red, like the hero's call button
 * (TTR-6238): the page's main button is one colour from top to bottom, whichever button the design check reads first.
 */
.wdp-cpage-form .wdp-btn--primary,
.wdp-reviews .wdp-btn--primary {
  background: var(--wdp-red);
  border-color: var(--wdp-red);
  color: #fff;
}
.wdp-cpage-form .wdp-btn--primary:hover,
.wdp-reviews .wdp-btn--primary:hover {
  background: var(--wdp-red-ink);
  border-color: var(--wdp-red-ink);
  color: #fff;
}

/* The text beside a photo: the service page's split block (.wdp-split), with the article's own lists and links. */
.wdp-csplit .wdp-split__body {
  font-size: 16px;
  color: #33465a;
}
.wdp-csplit .wdp-split__body p {
  margin: 0 0 14px;
}
.wdp-csplit .wdp-split__body h3 {
  font-size: 19px;
  font-weight: 800;
  margin: 18px 0 8px;
  color: var(--wdp-ink);
}
.wdp-csplit .wdp-split__body ul,
.wdp-csplit .wdp-split__body ol {
  margin: 0 0 14px;
  padding-left: 20px;
}
.wdp-csplit .wdp-split__body li {
  margin-bottom: 6px;
}
.wdp-csplit .wdp-split__body a,
.wdp-cband__col a,
.wdp-cfaq .wdp-qa__a a {
  color: var(--wdp-red-ink);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.wdp-csplit--lead .wdp-split__body > div > p:first-child {
  font-size: 18px;
  color: var(--wdp-ink);
}
@media (min-width: 821px) {
  .wdp-csplit--flip .wdp-split__img {
    order: -1;
  }
  .wdp-csplit--flip .wdp-split__grid {
    grid-template-columns: 0.95fr 1.05fr;
  }
}
.v2-later {
  background: #dfe5ec;
}
.wdp-split__img .v2-later {
  width: 100%;
  height: 100%;
}
`);
