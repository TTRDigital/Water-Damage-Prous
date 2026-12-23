import type { SiteSettings } from "@/lib/types";
import { TEXTING_PRIVACY, textingTerms } from "@/lib/texting";

/*
 * The footer's Privacy, Terms and Accessibility pages (DRAFTS for Kia's review, Dec 2026). They say only what the
 * site actually does: what the forms collect and where it goes, the analytics and embedded services on the
 * site, and the accessibility work in the code. Kept out of search (noIndex) and the sitemap until approved:
 * once approved, set `draft: false` and they are indexed and listed (app/sitemap.ts).
 *
 * Contact details come from Site settings, so they match the rest of the site.
 */

/** `p` may hold links written as [text](/page/) (components/ui/Rich.tsx). */
export type LegalBlock = { h2: string } | { p: string } | { ul: string[] };

export type LegalPage = {
  slug: string;
  title: string;
  kicker: string;
  updated: string;
  draft: boolean;
  seo: { title: string; description: string };
  body: (s: SiteSettings) => LegalBlock[];
};

const address = (s: SiteSettings) => `${s.street}, ${s.city}, ${s.region} ${s.postalCode}`;

export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    kicker: "Your information",
    updated: "December 2026",
    draft: true,
    seo: {
      title: "Privacy Policy - Water Damage Pro",
      description: "What Water Damage Pro collects through waterdamageprous.com, how we use it, and how to reach us about it.",
    },
    body: (s) => [
      { p: `This page explains what ${s.name} collects through waterdamageprous.com and what we do with it.` },
      { h2: "Who we are" },
      { p: `${s.name}, ${address(s)}. Phone ${s.phone}.` },
      { h2: "What you send us" },
      { p: "Our forms ask for the details we need to help you:" },
      {
        ul: [
          "Request Immediate Help: your name, phone number, property address and what happened.",
          "Send Us a Message: your name, phone number, email address, property address and your message.",
          "Comments on our articles: your name, email address, website (optional) and your comment.",
        ],
      },
      {
        p: `With a form we also receive the page you sent it from, the page you first arrived on, the site that sent you to us and any campaign tags in the link you followed (for example utm_source or gclid). Your browser keeps these for that visit only, until you close the tab.`,
      },
      { h2: "How we use it" },
      {
        p: `We use what you send us to answer your request and to arrange and carry out the work you ask for. We may call or email you about it.`,
      },
      { p: "Form messages are delivered to the customer records system our website provider runs for us, where our team reads and answers them." },
      { h2: "Text messages (SMS)" },
      { p: TEXTING_PRIVACY },
      { h2: "Analytics and cookies" },
      {
        p: "We use Google Analytics to count visits and see which pages people use. It uses cookies, and it loads only after you scroll, tap or press a key, or after a few seconds on the page. You can turn it off in your browser with Google's opt-out add-on (tools.google.com/dlpage/gaoptout) or by blocking cookies.",
      },
      { p: "Our website provider also counts visits with a short script that does not set cookies." },
      {
        p: "If you tick \"Save my name, email, and website\" on a comment form, your browser stores those three details so the form is filled in next time. Untick it to remove them.",
      },
      { h2: "Services shown on our pages" },
      {
        p: "Some pages show a Google map of our service area and our Google reviews. These come from Google and from our reviews service, which may set their own cookies under their own privacy policies.",
      },
      { h2: "Your questions and requests" },
      { p: `To ask what information we have about you, or to have it corrected or deleted, call ${s.phone}.` },
      { h2: "Changes to this page" },
      { p: "If we change what we collect or how we use it, we will update this page and the date at the top." },
    ],
  },
  {
    slug: "terms",
    title: "Terms",
    kicker: "Texts and forms",
    updated: "December 2026",
    draft: true,
    seo: {
      title: "Terms - Water Damage Pro",
      description: "The terms for text messages from Water Damage Pro and for the forms on waterdamageprous.com.",
    },
    body: (s) => [
      { h2: "Text messages" },
      { p: textingTerms(s.phone) },
      { h2: "Our forms" },
      { p: `When you send a form on waterdamageprous.com, you ask ${s.name} to contact you about your request. It does not commit you to hire us.` },
      { h2: "Contact us" },
      { p: `${s.name}, ${address(s)}. Phone ${s.phone}.` },
    ],
  },
  {
    slug: "accessibility",
    title: "Accessibility",
    kicker: "Using this site",
    updated: "December 2026",
    draft: true,
    seo: {
      title: "Accessibility - Water Damage Pro",
      description: "How Water Damage Pro works to make waterdamageprous.com usable for everyone, and how to tell us about a problem.",
    },
    body: (s) => [
      {
        p: `We want everyone to be able to use waterdamageprous.com and reach ${s.name} quickly, including people who use a screen reader, a keyboard, zoom or other assistive tools.`,
      },
      { h2: "What we have done" },
      {
        ul: [
          "A \"Skip to content\" link at the top of every page for keyboard and screen reader users.",
          "The menus, buttons, questions and forms work with a keyboard.",
          "Photos that carry information have text descriptions; decorative ones are hidden from screen readers.",
          "Every form field has a label, and form errors are named in words, not only by color.",
          "If your device is set to reduce motion, the page animations are turned off.",
          `Our phone number stays on screen on every page, so you can always call ${s.phone}.`,
        ],
      },
      { h2: "What is outside our control" },
      {
        p: "Some pages show content from other services, such as Google Maps and our Google reviews. We cannot change how those parts work. Some of our older articles use an older page layout that we are still updating.",
      },
      { h2: "Tell us about a problem" },
      {
        p: `If something on this site does not work for you, please tell us which page it was on and what happened. Call ${s.phone}. If a form does not work for you, call us and we will take your request by phone.`,
      },
    ],
  },
];
