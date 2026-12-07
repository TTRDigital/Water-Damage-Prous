import { minifyCss } from "./shared";

/* Direction A "Rapid response" (TTR-3659): printed only by ContentPageView (see minifyCss in ./shared). */

export const directionA = minifyCss(`
/*
 * Content page design, direction A "Rapid response" (TTR-3659). Only pages with data-ttr-design="wdp-v2"
 * render these classes. Colors and fonts are the site's own (app/styles/wdp.css variables).
 */
.v2a {
  --a-red: var(--wdp-red-ink, #d10000);
  --a-navy: var(--wdp-navy, #0a1826);
  --a-ink: #142333;
  --a-muted: #4f6072;
  --a-line: #e3e8ee;
  --a-paper: #f5f7fa;
  --a-green: #0c7a52;
  font-family: var(--wdp-font-body);
  color: var(--a-ink);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  padding-bottom: 72px;
}
.v2a h1,
.v2a h2,
.v2a h3 {
  font-family: var(--wdp-font-display);
  letter-spacing: -0.02em;
  margin: 0;
  color: inherit;
}
.v2a a {
  color: inherit;
}
.v2a svg {
  width: 18px;
  height: 18px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.v2a-wrap {
  width: 100%;
  max-width: 1240px;
  margin-inline: auto;
  padding-inline: 20px;
}
.v2a-narrow {
  max-width: 860px;
}
.v2a-kicker {
  margin: 0 0 10px;
  font: 800 12.5px/1.2 var(--wdp-font-display);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--a-red);
}
.v2a-kicker--light {
  color: #ffb3b3;
}
.v2a-head {
  max-width: 720px;
  margin-bottom: 32px;
}
.v2a-head h2,
.v2a-ins h2,
.v2a-areas h2 {
  font-size: clamp(28px, 3.4vw, 40px);
  line-height: 1.1;
  font-weight: 800;
}

/* Buttons */
.v2a-btn {
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 999px;
  font: 800 16px/1 var(--wdp-font-display);
  text-decoration: none;
  transition: transform 0.15s, background 0.15s;
}
.v2a-btn:hover {
  transform: translateY(-1px);
}
.v2a-btn--call {
  background: var(--a-red);
  color: #fff !important;
  box-shadow: 0 10px 24px -10px rgba(209, 0, 0, 0.7);
}
.v2a-btn--call:hover {
  background: #b00000;
}
.v2a-btn--ghost {
  border: 2px solid rgba(255, 255, 255, 0.7);
  color: #fff !important;
}
.v2a-btn--block {
  width: 100%;
  font-size: 19px;
  min-height: 58px;
}
.v2a-btn .wdp-btn__ico {
  width: 20px;
  height: 20px;
}

/* Hero */
.v2a-hero {
  position: relative;
  color: #fff;
  background: var(--a-navy);
  padding: 112px 0 48px;
  overflow: hidden;
}
.v2a-hero__media {
  position: absolute;
  inset: 0;
}
.v2a-hero__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.v2a-hero__media::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(8, 18, 30, 0.94) 0%, rgba(8, 18, 30, 0.82) 48%, rgba(8, 18, 30, 0.45) 100%);
}
.v2a-hero__grid {
  position: relative;
  display: grid;
  gap: 28px;
}
.v2a-crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  margin-bottom: 18px;
}
.v2a-crumbs a {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
}
.v2a-crumbs a:hover {
  text-decoration: underline;
}
.v2a-live {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  font: 700 13px/1.2 var(--wdp-font-display);
}
.v2a-live__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #33d17a;
  box-shadow: 0 0 0 4px rgba(51, 209, 122, 0.25);
}
.v2a-hero h1 {
  font-size: clamp(32px, 5vw, 56px);
  line-height: 1.04;
  font-weight: 800;
  max-width: 760px;
}
.v2a-hero__intro {
  margin: 14px 0 0;
  font-size: 18px;
  color: rgba(255, 255, 255, 0.88);
  max-width: 620px;
}
.v2a-hero__ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}
.v2a-hero .v2a-btn--call {
  min-height: 58px;
  font-size: 18px;
  padding: 0 28px;
}
.v2a-ticks {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  margin: 22px 0 0;
  padding: 0;
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}
.v2a-ticks li {
  display: flex;
  align-items: center;
  gap: 6px;
}
.v2a-ticks svg {
  color: #5fe39a;
}
.v2a-answer {
  align-self: end;
  background: #fff;
  color: var(--a-ink);
  border-radius: 18px;
  padding: 24px 24px 20px;
  border-top: 5px solid var(--a-red);
  box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.6);
}
.v2a-answer__label {
  margin: 0 0 8px;
  font: 800 12.5px/1.2 var(--wdp-font-display);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--a-red);
}
.v2a-answer .v2a-prose p {
  font: 600 16.5px/1.6 var(--wdp-font-display);
  margin: 0;
}
.v2a-answer__by {
  margin: 14px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--a-line);
  font-size: 13px;
  color: var(--a-muted);
}

/* Trust row */
.v2a-trust {
  background: #fff;
  border-bottom: 1px solid var(--a-line);
}
.v2a-trust__in {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
  padding-block: 18px;
  font: 700 14px/1.3 var(--wdp-font-display);
}
.v2a-trust__in span {
  display: flex;
  align-items: center;
  gap: 8px;
}
.v2a-trust svg {
  color: var(--a-red);
}

/* Main: text + sticky call card */
.v2a-main {
  display: grid;
  gap: 40px;
  padding-block: 48px 64px;
}
.v2a-article {
  min-width: 0;
  max-width: 760px;
}
.v2a-toc {
  background: var(--a-paper);
  border: 1px solid var(--a-line);
  border-radius: 16px;
  padding: 20px 22px;
  margin-bottom: 36px;
}
.v2a-toc__label {
  margin: 0 0 10px;
  font: 800 13px/1.2 var(--wdp-font-display);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--a-muted);
}
.v2a-toc ol {
  margin: 0;
  padding-left: 22px;
  display: grid;
  gap: 8px;
}
.v2a-toc li::marker {
  color: var(--a-red);
  font-weight: 800;
}
.v2a-toc a {
  font-weight: 600;
  text-decoration: none;
}
.v2a-toc a:hover {
  color: var(--a-red);
  text-decoration: underline;
}
.v2a-part {
  padding-top: 8px;
  margin-bottom: 36px;
  scroll-margin-top: 90px;
}
.v2a-part h2 {
  font-size: clamp(24px, 2.6vw, 31px);
  line-height: 1.18;
  font-weight: 800;
  margin-bottom: 14px;
  padding-left: 16px;
  border-left: 5px solid var(--a-red);
}
.v2a-prose {
  font-size: 17.5px;
  line-height: 1.72;
  color: #233446;
}
.v2a-prose p {
  margin: 0 0 18px;
}
.v2a-prose h3 {
  font-size: 21px;
  line-height: 1.3;
  font-weight: 800;
  margin: 26px 0 10px;
  color: var(--a-ink);
}
.v2a-prose h4 {
  font-size: 18px;
  margin: 20px 0 8px;
}
.v2a-prose ul,
.v2a-prose ol {
  margin: 0 0 20px;
  padding-left: 0;
  list-style: none;
  display: grid;
  gap: 10px;
}
.v2a-prose ul li {
  position: relative;
  padding-left: 30px;
}
.v2a-prose ul li::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 0.45em;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffe5e5 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d10000' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center/10px no-repeat;
}
.v2a-prose ol {
  counter-reset: v2a;
}
.v2a-prose ol li {
  counter-increment: v2a;
  position: relative;
  padding-left: 38px;
}
.v2a-prose ol li::before {
  content: counter(v2a);
  position: absolute;
  left: 0;
  top: 0.1em;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--a-navy);
  color: #fff;
  font: 800 13px/26px var(--wdp-font-display);
  text-align: center;
}
.v2a-prose a {
  color: var(--a-red);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.v2a-prose blockquote {
  margin: 0 0 20px;
  padding: 16px 20px;
  border-left: 4px solid var(--a-red);
  background: var(--a-paper);
  border-radius: 0 12px 12px 0;
}
.v2a-prose blockquote p:last-child {
  margin: 0;
}
.v2a-prose .has-small-font-size {
  font-size: 14px;
  color: var(--a-muted);
}

/* Job photos between sections */
.v2a-jobs,
.v2a-photo {
  margin: 8px 0 40px;
}
.v2a-jobs__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.v2a-jobs__item {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
}
.v2a-jobs__item:first-child {
  grid-column: 1 / -1;
}
.v2a-jobs__item :is(img, .v2-later),
.v2a-photo :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.v2a-jobs__item:first-child :is(img, .v2-later) {
  aspect-ratio: 16 / 9;
}
.v2a-jobs__item span {
  position: absolute;
  left: 10px;
  bottom: 10px;
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(8, 18, 30, 0.78);
  color: #fff;
  font: 700 12.5px/1.2 var(--wdp-font-display);
}
.v2a-jobs figcaption,
.v2a-photo figcaption {
  margin-top: 8px;
  font-size: 13px;
  color: var(--a-muted);
}
.v2a-photo :is(img, .v2-later) {
  border-radius: 16px;
  aspect-ratio: 16 / 9;
}

/* Call band inside the text */
.v2a-inline-cta {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 0 40px;
  padding: 22px 24px;
  border-radius: 18px;
  background: var(--a-navy);
  color: #fff;
}
.v2a-inline-cta strong {
  display: block;
  font: 800 21px/1.2 var(--wdp-font-display);
  margin-bottom: 4px;
}
.v2a-inline-cta span {
  color: rgba(255, 255, 255, 0.82);
  font-size: 15.5px;
}

/* Side call card */
.v2a-side {
  display: none;
}
.v2a-callcard {
  border-radius: 20px;
  padding: 24px;
  background: var(--a-navy);
  color: #fff;
  box-shadow: 0 24px 50px -30px rgba(8, 18, 30, 0.7);
}
.v2a-callcard__live {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font: 700 13px/1.2 var(--wdp-font-display);
  color: #9ff0c2;
}
.v2a-callcard__h {
  margin: 0 0 16px;
  font: 800 24px/1.15 var(--wdp-font-display);
}
.v2a-callcard__now {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 14.5px;
  color: rgba(255, 255, 255, 0.85);
}
.v2a-callcard__now p {
  margin: 0;
}
.v2a-callcard__sub {
  margin: 0 0 6px !important;
  font-weight: 800;
  color: #fff;
}
.v2a-callcard__list {
  list-style: none;
  padding: 0;
  margin: 16px 0 0;
  display: grid;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}
.v2a-callcard__list li {
  display: flex;
  gap: 8px;
  align-items: center;
}
.v2a-callcard__list svg {
  color: #5fe39a;
}
.v2a-sidequote {
  margin: 16px 0 0;
  padding: 20px 22px;
  border: 1px solid var(--a-line);
  border-radius: 18px;
  background: #fff;
}
.v2a-sidequote blockquote {
  margin: 6px 0 10px;
  font-size: 15px;
  line-height: 1.55;
}
.v2a-sidequote figcaption {
  font-size: 13px;
  color: var(--a-muted);
}
.v2a-stars {
  margin: 0;
  color: var(--wdp-gold, #f5a524);
  letter-spacing: 2px;
  font-size: 16px;
}

/* Insurance */
.v2a-ins {
  background: linear-gradient(135deg, #075e40, var(--a-green));
  color: #fff;
  padding-block: 64px;
}
.v2a-ins__grid {
  display: grid;
  gap: 32px;
  align-items: center;
}
.v2a-ins__photo :is(img, .v2-later) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 20px;
}
.v2a-ins__lead {
  margin: 14px 0 24px;
  font-size: 17px;
  color: rgba(255, 255, 255, 0.9);
}
.v2a-ins__steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}
.v2a-ins__steps li {
  padding: 16px 18px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
.v2a-ins__steps span {
  display: block;
  font: 800 11.5px/1 var(--wdp-font-display);
  letter-spacing: 0.14em;
  color: #b9f5d6;
  margin-bottom: 6px;
}
.v2a-ins__steps strong {
  font: 800 18px/1.2 var(--wdp-font-display);
}
.v2a-ins__steps p {
  margin: 4px 0 0;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.85);
}
.v2a-ins__carriers {
  margin: 18px 0 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

/* Reviews */
.v2a-reviews {
  background: var(--a-paper);
  padding-block: 64px;
}
.v2a-reviews__grid {
  display: grid;
  gap: 16px;
}
.v2a-review {
  margin: 0;
  padding: 24px;
  background: #fff;
  border: 1px solid var(--a-line);
  border-radius: 18px;
  display: flex;
  flex-direction: column;
}
.v2a-review blockquote {
  margin: 10px 0 18px;
  font-size: 16.5px;
  line-height: 1.6;
  flex: 1;
}
.v2a-review figcaption {
  display: flex;
  align-items: center;
  gap: 12px;
}
.v2a-review__i {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--a-navy);
  color: #fff;
  font: 800 16px/40px var(--wdp-font-display);
  text-align: center;
}
.v2a-review strong {
  display: block;
  font-size: 15px;
}
.v2a-review small {
  font-size: 13px;
  color: var(--a-muted);
}

/* FAQ */
.v2a-faq {
  padding-block: 64px;
  scroll-margin-top: 80px;
}
.v2a-faq__list {
  display: grid;
  gap: 12px;
}
.v2a-qa {
  border: 1px solid var(--a-line);
  border-radius: 16px;
  background: #fff;
}
.v2a-qa[open] {
  border-color: #f3b3b3;
  box-shadow: 0 12px 30px -20px rgba(209, 0, 0, 0.35);
}
.v2a-qa summary {
  list-style: none;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  font: 800 17px/1.4 var(--wdp-font-display);
}
.v2a-qa summary::-webkit-details-marker {
  display: none;
}
.v2a-qa summary::after {
  content: "+";
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ffe5e5;
  color: var(--a-red);
  font: 800 20px/28px var(--wdp-font-display);
  text-align: center;
}
.v2a-qa[open] summary::after {
  content: "–";
}
.v2a-qa .v2a-prose {
  padding: 0 20px 6px;
  font-size: 16.5px;
}
.v2a-faq__after {
  margin-top: 20px;
}

/* Service areas */
.v2a-areas {
  background: var(--a-navy);
  color: #fff;
  padding-block: 64px;
}
.v2a-areas .v2a-kicker {
  color: #ffb3b3;
}
.v2a-areas__grid {
  display: grid;
  gap: 32px;
}
.v2a-areas__lead {
  margin: 14px 0 24px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 17px;
}
.v2a-areas__groups {
  display: grid;
  gap: 24px;
}
.v2a-areas__label {
  margin: 0 0 12px;
  font: 800 13px/1.2 var(--wdp-font-display);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.65);
}
.v2a-areas ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.v2a-areas li a,
.v2a-areas li span {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  font-weight: 600;
  font-size: 14.5px;
  text-decoration: none;
}
.v2a-areas li a:hover {
  background: #fff;
  color: var(--a-navy);
}

/* Related services */
.v2a-related {
  padding-block: 64px;
}
.v2a-related__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
}
.v2a-related__grid a {
  display: flex;
  flex-direction: column;
  gap: 6px;
  height: 100%;
  padding: 22px;
  border: 1px solid var(--a-line);
  border-radius: 18px;
  text-decoration: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.v2a-related__grid a:hover {
  border-color: #f3b3b3;
  box-shadow: 0 16px 36px -24px rgba(8, 18, 30, 0.45);
}
.v2a-related__icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #ffe5e5;
  color: var(--a-red);
  display: grid;
  place-items: center;
  margin-bottom: 6px;
}
.v2a-related__icon svg {
  width: 22px;
  height: 22px;
}
.v2a-related__grid strong {
  font: 800 18px/1.25 var(--wdp-font-display);
}
.v2a-related__grid span {
  font-size: 15px;
  color: var(--a-muted);
}
.v2a-related__grid em {
  margin-top: auto;
  padding-top: 8px;
  font-style: normal;
  font-weight: 800;
  font-size: 14.5px;
  color: var(--a-red);
}

/* The site's form */
.v2a-form {
  scroll-margin-top: 70px;
}
.v2a-form .wdp-form__rating {
  display: none;
}

/* Phones: fixed call bar */
.v2a-mbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 90;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 -8px 24px -12px rgba(8, 18, 30, 0.35);
}
.v2a-mbar a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  border-radius: 999px;
  background: var(--a-red);
  color: #fff;
  font: 800 17px/1 var(--wdp-font-display);
  text-decoration: none;
}
.v2a-mbar .wdp-btn__ico {
  width: 20px;
  height: 20px;
}

@media (min-width: 640px) {
  .v2a-trust__in {
    grid-template-columns: repeat(4, auto);
    justify-content: space-between;
  }
  .v2a-inline-cta {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  .v2a-jobs__grid {
    grid-template-columns: 2fr 1fr;
    grid-template-rows: 1fr 1fr;
  }
  .v2a-jobs__item:first-child {
    grid-column: 1;
    grid-row: 1 / span 2;
  }
  .v2a-jobs__item:first-child :is(img, .v2-later) {
    aspect-ratio: auto;
  }
  .v2a-reviews__grid,
  .v2a-related__grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 960px) {
  .v2a {
    padding-bottom: 0;
  }
  .v2a-mbar {
    display: none;
  }
  .v2a-hero {
    padding: 150px 0 72px;
  }
  .v2a-hero__grid {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    align-items: end;
    gap: 48px;
  }
  .v2a-main {
    grid-template-columns: minmax(0, 760px) 340px;
    justify-content: space-between;
    padding-block: 64px 80px;
  }
  .v2a-side {
    display: block;
    position: sticky;
    top: 96px;
    align-self: start;
  }
  .v2a-ins__grid {
    grid-template-columns: 1fr 1.1fr;
    gap: 56px;
  }
  .v2a-ins__steps {
    grid-template-columns: repeat(3, 1fr);
  }
  .v2a-reviews__grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .v2a-areas__grid {
    grid-template-columns: 1fr 1.3fr;
    gap: 56px;
  }
  .v2a-related__grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .v2a-btn {
    transition: none;
  }
}

/* The old Elementor kit capitalizes every word on <body>; these pages read in normal sentence case. */
.v2a {
  text-transform: none;
}

/* Sizes the old kit would otherwise set. */
.v2a-inline-cta span,
.v2a-areas__lead {
  line-height: 1.55;
}
.v2a-related__grid em {
  font-size: 14.5px;
}

/* Body text in the system UI font on these pages: the Inter download is the largest thing on the first screen after the scripts. */
:root:has(main[data-ttr-design="wdp-v2"]) {
  --wdp-font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}
.v2-later {
  background: #dfe5ec;
}
`);
