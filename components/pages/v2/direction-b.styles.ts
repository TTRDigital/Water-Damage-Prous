import { minifyCss } from "./shared";

/* Direction B "Field guide" (TTR-3659): printed only by ContentPageView (see minifyCss in ./shared). */

export const directionB = minifyCss(`
/*
 * Content page design, direction B "Field guide" (TTR-3659). Only pages with data-ttr-design="wdp-v2"
 * render these classes. Colors and fonts are the site's own (app/styles/wdp.css variables).
 */
.v2b {
  --b-red: var(--wdp-red-ink, #d10000);
  --b-navy: var(--wdp-navy, #0a1826);
  --b-ink: #142333;
  --b-text: #2a3a4b;
  --b-muted: #566779;
  --b-line: #e3e8ee;
  --b-paper: #f5f7fa;
  --b-warm: #fff6f2;
  font-family: var(--wdp-font-body);
  color: var(--b-ink);
  line-height: 1.6;
  text-transform: none; /* the old Elementor kit capitalizes every word on <body> */
  -webkit-font-smoothing: antialiased;
  padding-bottom: 72px;
}
.v2b h1,
.v2b h2,
.v2b h3 {
  font-family: var(--wdp-font-display);
  letter-spacing: -0.02em;
  margin: 0;
  color: inherit;
}
.v2b a {
  color: inherit;
}
.v2b svg {
  width: 18px;
  height: 18px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.v2b-wrap {
  width: 100%;
  max-width: 1160px;
  margin-inline: auto;
  padding-inline: 20px;
}
.v2b-label {
  margin: 0 0 10px;
  font: 800 12.5px/1.2 var(--wdp-font-display);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--b-red);
}
.v2b h2 {
  font-size: clamp(26px, 3.2vw, 38px);
  line-height: 1.12;
  font-weight: 800;
}

/* Buttons */
.v2b-btn {
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 12px;
  font: 800 16px/1 var(--wdp-font-display);
  text-decoration: none;
}
.v2b-btn--call {
  background: var(--b-red);
  color: #fff !important;
}
.v2b-btn--call:hover {
  background: #b00000;
}
.v2b-btn--light {
  background: #fff;
  color: var(--b-navy) !important;
}
.v2b-btn .wdp-btn__ico {
  width: 20px;
  height: 20px;
}

/* Title band */
.v2b-top {
  background: var(--b-navy);
  color: #fff;
  padding: 104px 0 120px;
}
.v2b-top__in {
  max-width: 900px;
}
.v2b-crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 18px;
}
.v2b-crumbs a {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
}
.v2b-crumbs a:hover {
  text-decoration: underline;
}
.v2b-top h1 {
  font-size: clamp(32px, 4.8vw, 54px);
  line-height: 1.06;
  font-weight: 800;
}
.v2b-top__intro {
  margin: 14px 0 0;
  font-size: 18px;
  color: rgba(255, 255, 255, 0.85);
}
.v2b-by {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 22px;
  padding: 10px 16px 10px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  width: fit-content;
}
.v2b-by img {
  width: 36px;
  height: 35px;
  border-radius: 50%;
  background: #fff;
  padding: 4px;
}
.v2b-by strong {
  display: block;
  font: 700 14px/1.2 var(--wdp-font-display);
}
.v2b-by small {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.72);
}
.v2b-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}

/* Hero photo, overlapping the band */
.v2b-heroimg {
  margin-top: -88px;
}
.v2b-heroimg figure {
  margin: 0;
  position: relative;
}
.v2b-heroimg :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 20px;
  box-shadow: 0 30px 60px -36px rgba(8, 18, 30, 0.6);
  background: #cfd6de;
}
.v2b-heroimg figcaption {
  position: absolute;
  left: 14px;
  bottom: 14px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(8, 18, 30, 0.78);
  color: #fff;
  font: 700 12.5px/1.2 var(--wdp-font-display);
  font-style: normal;
}

/* Trust strip */
.v2b-trust {
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 24px auto 0;
}
.v2b-trust li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--b-paper);
  font: 700 14px/1.25 var(--wdp-font-display);
}
.v2b-trust svg {
  color: var(--b-red);
}

/* Reading column */
.v2b-read {
  max-width: 800px;
  padding-top: 40px;
  padding-bottom: 56px;
}
.v2b-short {
  padding: 24px;
  border-radius: 18px;
  background: var(--b-warm);
  border-left: 5px solid var(--b-red);
  margin-bottom: 32px;
}
.v2b-short__text p {
  margin: 0;
  font: 600 18px/1.6 var(--wdp-font-display);
  color: var(--b-ink);
}
.v2b-facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 20px;
  margin: 18px 0 0;
  padding-top: 16px;
  border-top: 1px solid #f2d6cc;
}
.v2b-facts dt {
  font: 800 11.5px/1.2 var(--wdp-font-display);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--b-muted);
}
.v2b-facts dd {
  margin: 4px 0 0;
  font-weight: 600;
  font-size: 15px;
}
.v2b-facts a {
  color: var(--b-red);
  font-weight: 800;
  text-decoration: none;
}
.v2b-toc {
  margin-bottom: 36px;
  padding: 20px 24px;
  border: 1px solid var(--b-line);
  border-radius: 18px;
}
.v2b-toc ol {
  margin: 0;
  padding-left: 22px;
  display: grid;
  gap: 8px;
}
.v2b-toc li::marker {
  color: var(--b-red);
  font-weight: 800;
}
.v2b-toc a {
  font-weight: 600;
  text-decoration: none;
}
.v2b-toc a:hover {
  color: var(--b-red);
  text-decoration: underline;
}
.v2b-part {
  margin-top: 8px;
  padding-top: 36px;
  border-top: 1px solid var(--b-line);
  margin-bottom: 28px;
  scroll-margin-top: 90px;
}
.v2b-part__n {
  margin: 0 0 6px;
  font: 800 14px/1 var(--wdp-font-display);
  color: var(--b-red);
  letter-spacing: 0.1em;
}
.v2b-part h2 {
  font-size: clamp(24px, 2.6vw, 30px);
  line-height: 1.2;
  margin-bottom: 14px;
}
.v2b-prose {
  font-size: 17.5px;
  line-height: 1.75;
  color: var(--b-text);
}
.v2b-prose p {
  margin: 0 0 18px;
}
.v2b-prose h3 {
  font-size: 21px;
  line-height: 1.3;
  font-weight: 800;
  margin: 26px 0 10px;
  color: var(--b-ink);
}
.v2b-prose h4 {
  font-size: 18px;
  margin: 20px 0 8px;
}
.v2b-prose ul,
.v2b-prose ol {
  margin: 0 0 20px;
  padding-left: 0;
  list-style: none;
  display: grid;
  gap: 10px;
}
.v2b-prose ul li {
  position: relative;
  padding-left: 26px;
}
.v2b-prose ul li::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 0.62em;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--b-red);
}
.v2b-prose ol {
  counter-reset: v2b;
}
.v2b-prose ol li {
  counter-increment: v2b;
  position: relative;
  padding-left: 38px;
}
.v2b-prose ol li::before {
  content: counter(v2b);
  position: absolute;
  left: 0;
  top: 0.1em;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--b-navy);
  color: #fff;
  font: 800 13px/26px var(--wdp-font-display);
  text-align: center;
}
.v2b-prose a {
  color: var(--b-red);
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: rgba(209, 0, 0, 0.35);
  text-underline-offset: 3px;
}
.v2b-prose blockquote {
  margin: 0 0 20px;
  padding: 16px 20px;
  border-left: 4px solid var(--b-red);
  background: var(--b-paper);
  border-radius: 0 12px 12px 0;
}
.v2b-prose blockquote p:last-child {
  margin: 0;
}
.v2b-prose .has-small-font-size {
  font-size: 14px;
  color: var(--b-muted);
}

/* Photos between sections */
.v2b-photo {
  margin: 8px 0 36px;
}
.v2b-photo :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  border-radius: 18px;
}
.v2b-photo figcaption {
  margin-top: 8px;
  font-size: 13.5px;
  font-style: normal;
  color: var(--b-muted);
}

/* Call card inside the text */
.v2b-cta {
  display: grid;
  margin: 8px 0 36px;
  border-radius: 20px;
  overflow: hidden;
  background: var(--b-navy);
  color: #fff;
}
.v2b-cta__photo :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: 160px;
  object-fit: cover;
}
.v2b-cta__body {
  padding: 22px 24px 24px;
}
.v2b-cta__h {
  margin: 0 0 6px;
  font: 800 22px/1.2 var(--wdp-font-display);
}
.v2b-cta__body p {
  margin: 0 0 16px;
  color: rgba(255, 255, 255, 0.85);
}

/* Insurance */
.v2b-ins {
  padding: 24px 0 64px;
}
.v2b-ins__card {
  display: grid;
  gap: 0;
  padding: 0;
  max-width: 1120px;
  border-radius: 24px;
  overflow: hidden;
  background: #eaf6f0;
}
.v2b-ins__photo :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 240px;
  object-fit: cover;
}
.v2b-ins__body {
  padding: 28px 24px 32px;
}
.v2b-ins .v2b-label {
  color: #0c7a52;
}
.v2b-ins__lead {
  margin: 12px 0 20px;
  font-size: 17px;
  color: var(--b-text);
}
.v2b-ins ol {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
}
.v2b-ins li {
  display: flex;
  gap: 14px;
}
.v2b-ins li > span {
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #0c7a52;
  color: #fff;
  font: 800 15px/34px var(--wdp-font-display);
  text-align: center;
}
.v2b-ins li strong {
  font: 800 17px/1.3 var(--wdp-font-display);
}
.v2b-ins li p {
  margin: 2px 0 0;
  color: var(--b-text);
  font-size: 15.5px;
}
.v2b-ins__carriers {
  margin: 20px 0 0;
  font-size: 14px;
  color: var(--b-muted);
}

/* Reviews */
.v2b-reviews {
  padding: 64px 0;
  background: var(--b-paper);
}
.v2b-reviews__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: end;
  gap: 16px;
  margin-bottom: 28px;
}
.v2b-reviews__score {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
}
.v2b-reviews__score strong {
  font: 800 44px/1 var(--wdp-font-display);
}
.v2b-reviews__score > span {
  display: grid;
  font-size: 14px;
  color: var(--b-muted);
}
.v2b-stars {
  color: var(--wdp-gold, #f5a524);
  letter-spacing: 2px;
  font-size: 16px;
}
.v2b-reviews__grid {
  display: grid;
  gap: 16px;
}
.v2b-reviews__grid figure {
  margin: 0;
  padding: 26px;
  border-radius: 18px;
  background: #fff;
  border: 1px solid var(--b-line);
  display: flex;
  flex-direction: column;
}
.v2b-reviews__grid blockquote {
  margin: 10px 0 16px;
  font: 600 17.5px/1.55 var(--wdp-font-display);
  flex: 1;
}
.v2b-reviews__grid figcaption {
  font-size: 14px;
  font-style: normal;
  color: var(--b-muted);
}
.v2b-reviews__grid figcaption strong {
  color: var(--b-ink);
}

/* FAQ */
.v2b-faq {
  padding: 64px 0;
  scroll-margin-top: 80px;
}
.v2b-faq__in {
  display: grid;
  gap: 28px;
}
.v2b-faq__call {
  margin: 14px 0 0;
  color: var(--b-muted);
}
.v2b-faq__call a {
  color: var(--b-red);
  font-weight: 800;
  text-decoration: none;
}
.v2b-faq__list {
  border-top: 1px solid var(--b-line);
}
.v2b-faq details {
  border-bottom: 1px solid var(--b-line);
}
.v2b-faq summary {
  list-style: none;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0;
  font: 700 18px/1.4 var(--wdp-font-display);
}
.v2b-faq summary::-webkit-details-marker {
  display: none;
}
.v2b-faq summary::after {
  content: "+";
  flex: none;
  font: 600 26px/1 var(--wdp-font-display);
  color: var(--b-red);
}
.v2b-faq details[open] summary::after {
  content: "−";
}
.v2b-faq details .v2b-prose {
  padding-bottom: 8px;
  font-size: 16.5px;
}
.v2b-faq__after {
  margin-top: 20px;
}

/* Service areas */
.v2b-areas {
  padding: 64px 0;
  background: var(--b-navy);
  color: #fff;
}
.v2b-areas .v2b-label {
  color: #ffb3b3;
}
.v2b-areas__in {
  display: grid;
  gap: 32px;
  align-items: center;
}
.v2b-areas__photo :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 20px;
}
.v2b-areas__lead {
  margin: 14px 0 24px;
  color: rgba(255, 255, 255, 0.85);
}
.v2b-areas__cols {
  display: grid;
  gap: 24px;
}
.v2b-areas__label {
  margin: 0 0 10px;
  font: 800 12.5px/1.2 var(--wdp-font-display);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.6);
}
.v2b-areas ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 16px;
}
.v2b-areas li {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 15px;
}
.v2b-areas li svg {
  width: 15px;
  height: 15px;
  color: #ff8080;
}
.v2b-areas li a {
  text-decoration: none;
}
.v2b-areas li a:hover {
  text-decoration: underline;
}

/* Related services */
.v2b-related {
  padding: 64px 0;
}
.v2b-related h2 {
  margin-bottom: 24px;
}
.v2b-related__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 16px;
}
.v2b-related__grid a {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid var(--b-line);
  text-decoration: none;
  transition: box-shadow 0.15s;
}
.v2b-related__grid a:hover {
  box-shadow: 0 18px 40px -26px rgba(8, 18, 30, 0.5);
}
.v2b-related__grid :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}
.v2b-related__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 20px 20px;
  flex: 1;
}
.v2b-related__body strong {
  font: 800 19px/1.25 var(--wdp-font-display);
}
.v2b-related__body span {
  color: var(--b-muted);
  font-size: 15px;
}
.v2b-related__body em {
  margin-top: auto;
  padding-top: 6px;
  font-style: normal;
  font-weight: 800;
  color: var(--b-red);
}

/* The site's form */
.v2b-form {
  scroll-margin-top: 70px;
}
.v2b-form .wdp-form__rating {
  display: none;
}

/* Phones: fixed call bar */
.v2b-mbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 90;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  background: rgba(10, 24, 38, 0.97);
}
.v2b-mbar a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  border-radius: 12px;
  background: var(--b-red);
  color: #fff;
  font: 800 17px/1 var(--wdp-font-display);
  text-decoration: none;
}
.v2b-mbar .wdp-btn__ico {
  width: 20px;
  height: 20px;
}

@media (min-width: 640px) {
  .v2b-trust {
    grid-template-columns: repeat(5, auto);
    justify-content: center;
  }
  .v2b-cta {
    grid-template-columns: 220px 1fr;
  }
  .v2b-cta__photo :is(img, .v2-later) {
    height: 100%;
  }
  .v2b-reviews__grid,
  .v2b-related__grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .v2b-areas__cols {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 960px) {
  .v2b {
    padding-bottom: 0;
  }
  .v2b-mbar {
    display: none;
  }
  .v2b-top {
    padding: 148px 0 150px;
  }
  .v2b-heroimg {
    margin-top: -110px;
    max-width: 1160px;
  }
  .v2b-heroimg :is(img, .v2-later) {
    aspect-ratio: 21 / 9;
  }
  .v2b-ins__card {
    grid-template-columns: 1fr 1.15fr;
  }
  .v2b-ins__body {
    padding: 44px 48px;
  }
  .v2b-faq__in {
    grid-template-columns: 1fr 1.6fr;
    gap: 56px;
  }
  .v2b-areas__in {
    grid-template-columns: 0.8fr 1.2fr;
    gap: 56px;
  }
}

/* Sizes the old kit would otherwise set. */
.v2b-cta__body p:not(.v2b-cta__h) {
  font-size: 16px;
  line-height: 1.55;
}
.v2b-faq__call,
.v2b-areas__lead {
  font-size: 16.5px;
  line-height: 1.6;
}
.v2b-related__body em {
  font-size: 15px;
}
.v2b-related__body span {
  line-height: 1.5;
}
@media (max-width: 639px) {
  .v2b-trust {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .v2b-trust li {
    padding: 8px 12px;
    font-size: 13px;
  }
  .v2b-short__text p {
    font-size: 17px;
  }
}

/* Body text in the system UI font on these pages: the Inter download is the largest thing on the first screen after the scripts. */
:root:has(main[data-ttr-design="wdp-v2"]) {
  --wdp-font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}
.v2-later {
  background: #dfe5ec;
}
`);
