"use client";

import { useEffect } from "react";

/*
 * Page behavior, run after React has hydrated: header turns solid on scroll, phone menu toggle,
 * hero slideshow (3 s crossfade), FAQ accordion and the motion below the first screen. Everything
 * degrades to visible, working content without JS.
 */
export function SiteScripts() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];

    /*
     * Speed: a section below the first screen is laid out only as it nears the screen (content-visibility,
     * app/styles/design.css). Anything here that measures an element inside such a section waits until then,
     * so it never makes the browser lay out the whole page at load. Sections on the first screen, and
     * everything outside the sections (header, footer), run at once, as before.
     */
    const fold = window.innerHeight;
    const sectionTops = new Map<HTMLElement, number>();
    const sectionOf = (el: Element) => el.closest<HTMLElement>("#main > section");
    const isLater = (sec: HTMLElement | null): sec is HTMLElement => {
      if (!sec) return false;
      if (!sectionTops.has(sec)) sectionTops.set(sec, sec.getBoundingClientRect().top + window.scrollY);
      return (sectionTops.get(sec) as number) - window.scrollY > fold;
    };
    const waiting = new Map<Element, (() => void)[]>();
    const near =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (!e.isIntersecting) continue;
                near?.unobserve(e.target);
                const jobs = waiting.get(e.target) ?? [];
                waiting.delete(e.target);
                jobs.forEach((job) => job());
              }
            },
            { rootMargin: "0px 0px 50% 0px" },
          )
        : null;
    if (near) cleanups.push(() => near.disconnect());
    /** Runs `job` now, or once the section holding `el` comes within half a screen of view (when the browser lays it out). */
    const whenNear = (el: Element, job: () => void) => {
      const sec = sectionOf(el);
      if (!near || !isLater(sec)) return job();
      if (!waiting.has(sec)) {
        waiting.set(sec, []);
        near.observe(sec);
      }
      waiting.get(sec)?.push(job);
    };

    /* Header: transparent over the hero, solid on scroll. */
    const header = document.querySelector<HTMLElement>(".wdp-header");
    if (header) {
      const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    /* Phone menu. */
    const toggle = document.querySelector<HTMLButtonElement>(".wdp-navtoggle");
    const nav = document.querySelector<HTMLElement>(".wdp-nav");
    if (toggle && nav) {
      const onToggle = () => {
        const open = nav.classList.toggle("is-open");
        header?.classList.toggle("is-menu-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      };
      toggle.addEventListener("click", onToggle);
      cleanups.push(() => toggle.removeEventListener("click", onToggle));
    }

    /*
     * Menu dropdowns (components/layout/Header.tsx). Wide screens also open them on hover and focus (CSS);
     * the arrow button opens and closes one (touch, keyboard, phone menu). Escape or a click outside closes it.
     */
    const subItems = Array.from(document.querySelectorAll<HTMLElement>(".wdp-nav__item.has-sub"));
    const setSub = (li: HTMLElement, open: boolean) => {
      li.classList.toggle("is-open", open);
      li.querySelector(".wdp-nav__more")?.setAttribute("aria-expanded", open ? "true" : "false");
    };
    const closeSubs = (except?: HTMLElement) => subItems.forEach((li) => li !== except && li.classList.contains("is-open") && setSub(li, false));
    const subHandlers = subItems.map((li) => {
      const btn = li.querySelector<HTMLButtonElement>(".wdp-nav__more");
      const h = () => {
        const open = !li.classList.contains("is-open");
        closeSubs(li);
        setSub(li, open);
      };
      btn?.addEventListener("click", h);
      return () => btn?.removeEventListener("click", h);
    });
    const onSubKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const open = subItems.find((li) => li.classList.contains("is-open") || li.contains(document.activeElement));
      if (!open) return;
      setSub(open, false);
      open.classList.add("is-shut");
      open.querySelector<HTMLElement>(".wdp-nav__more")?.focus();
    };
    const onSubClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.(".wdp-nav__item.has-sub")) closeSubs();
    };
    // After Escape a hovered or focused dropdown stays shut until the pointer or focus leaves it.
    const unshut = subItems.map((li) => {
      const h = () => li.classList.remove("is-shut");
      li.addEventListener("mouseleave", h);
      li.addEventListener("focusout", (e) => !li.contains(e.relatedTarget as Node) && h());
      return () => li.removeEventListener("mouseleave", h);
    });
    document.addEventListener("keydown", onSubKey);
    document.addEventListener("click", onSubClick);
    cleanups.push(() => {
      subHandlers.forEach((h) => h());
      unshut.forEach((h) => h());
      document.removeEventListener("keydown", onSubKey);
      document.removeEventListener("click", onSubClick);
    });

    /* Hero slideshow. Its 2nd and 3rd photos wait in data-later (components/sections/HeroSlides.tsx) until the page has loaded.
       The service cards' and the home page's reason cards' photos wait the same way, in a <noscript data-later> (components/sections/Sections.tsx): its markup goes in right after it. */
    const later = () => {
      document.querySelectorAll<HTMLElement>(".wdp-hero__slide[data-later]").forEach((el) => {
        if (!el.firstChild) el.innerHTML = el.dataset.later ?? "";
      });
      document.querySelectorAll<HTMLElement>("noscript[data-later]").forEach((el) => {
        if (el.dataset.later === "") {
          el.dataset.later = "done";
          el.insertAdjacentHTML("afterend", el.textContent ?? "");
        }
      });
    };
    if (document.readyState === "complete") later();
    else {
      window.addEventListener("load", later, { once: true });
      cleanups.push(() => window.removeEventListener("load", later));
    }
    const hero = document.querySelector<HTMLElement>(".wdp-hero");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (hero) {
      const slides = Array.from(hero.querySelectorAll<HTMLElement>(".wdp-hero__slide"));
      const dots = Array.from(hero.querySelectorAll<HTMLButtonElement>(".wdp-hero__dot"));
      if (slides.length > 1 && !reduce) {
        let i = 0;
        let timer = 0;
        const show = (n: number) => {
          slides[i].setAttribute("data-active", "false");
          dots[i]?.setAttribute("aria-current", "false");
          i = (n + slides.length) % slides.length;
          slides[i].setAttribute("data-active", "true");
          dots[i]?.setAttribute("aria-current", "true");
        };
        const start = () => {
          timer = window.setInterval(() => show(i + 1), 3000);
        };
        const handlers = dots.map((d, x) => {
          const h = () => {
            window.clearInterval(timer);
            show(x);
            start();
          };
          d.addEventListener("click", h);
          return () => d.removeEventListener("click", h);
        });
        start();
        cleanups.push(() => {
          window.clearInterval(timer);
          handlers.forEach((h) => h());
        });
      }
    }

    /* FAQ accordion. */
    const qs = Array.from(document.querySelectorAll<HTMLButtonElement>(".wdp-qa__q"));
    const faqHandlers = qs.map((btn) => {
      const h = () => {
        const qa = btn.parentElement as HTMLElement;
        const panel = qa.querySelector<HTMLElement>(".wdp-qa__a");
        if (!panel) return;
        const open = qa.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        panel.style.maxHeight = open ? `${panel.scrollHeight + 40}px` : "0px";
      };
      btn.addEventListener("click", h);
      return () => btn.removeEventListener("click", h);
    });
    cleanups.push(() => faqHandlers.forEach((h) => h()));

    /* Reviews widget (GoHighLevel, components/sections/Sections.tsx): it reports its height; the iframe follows it. */
    const reviewFrames = Array.from(document.querySelectorAll<HTMLIFrameElement>("iframe.wdp-reviews__frame"));
    if (reviewFrames.length) {
      const onMessage = (e: MessageEvent) => {
        if (e.origin !== "https://reputationhub.site" || !Array.isArray(e.data) || e.data[0] !== "lc.setHeight") return;
        const height = Number((e.data[1] as { height?: unknown } | undefined)?.height);
        const frame = reviewFrames.find((f) => f.contentWindow === e.source);
        if (frame && height > 0) frame.height = String(Math.ceil(height));
      };
      window.addEventListener("message", onMessage);
      cleanups.push(() => window.removeEventListener("message", onMessage));
    }

    /* Real reviews rail (components/sections/Sections.tsx): arrows, and "More" on reviews too long for the card. */
    document.querySelectorAll<HTMLElement>(".wdp-revnav").forEach((nav) => {
      const rail = document.getElementById(nav.dataset.for ?? "");
      if (!rail) return;
      const [prev, next] = Array.from(nav.querySelectorAll<HTMLButtonElement>("button"));
      const sync = () => {
        prev.disabled = rail.scrollLeft < 4;
        next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      };
      const go = (dir: number) =>
        rail.scrollBy({
          left: dir * rail.clientWidth * 0.9,
          behavior: reduce ? "auto" : "smooth",
        });
      const onPrev = () => go(-1);
      const onNext = () => go(1);
      prev.addEventListener("click", onPrev);
      next.addEventListener("click", onNext);
      rail.addEventListener("scroll", sync, { passive: true });
      whenNear(rail, sync);
      cleanups.push(() => {
        prev.removeEventListener("click", onPrev);
        next.removeEventListener("click", onNext);
        rail.removeEventListener("scroll", sync);
      });
    });
    document.querySelectorAll<HTMLElement>(".wdp-revrail").forEach((rail) => {
      rail.classList.add("js-clamp");
      const cards = Array.from(rail.querySelectorAll<HTMLElement>(".wdp-rev"));
      cards.forEach((card) => {
        const btn = card.querySelector<HTMLButtonElement>(".wdp-rev__more");
        btn?.addEventListener("click", () => {
          const open = card.classList.toggle("is-open");
          btn.setAttribute("aria-expanded", open ? "true" : "false");
          btn.textContent = (open ? btn.dataset.less : btn.dataset.more) ?? btn.textContent;
        });
      });
      // Which reviews are cut short depends on the width and the font: measure all, then show their buttons
      // (no layout per card); again once the fonts are in and when the width changes. An open review stays open.
      const measure = () => {
        const long = cards.map((c) => {
          if (c.classList.contains("is-open")) return true;
          const p = c.querySelector<HTMLElement>(".wdp-rev__text");
          return !!p && p.scrollHeight > p.clientHeight + 2;
        });
        cards.forEach((card, i) => {
          const btn = card.querySelector<HTMLButtonElement>(".wdp-rev__more");
          if (btn) btn.hidden = !long[i];
        });
      };
      let measured = false;
      whenNear(rail, () => {
        measured = true;
        measure();
      });
      document.fonts?.ready.then(() => measured && measure());
      let w = window.innerWidth;
      const onResize = () => {
        if (measured && window.innerWidth !== w) {
          w = window.innerWidth;
          measure();
        }
      };
      window.addEventListener("resize", onResize);
      cleanups.push(() => window.removeEventListener("resize", onResize));
    });

    /* Swipe strips on phones (benefits, reviews) hold nothing focusable: make them reachable by keyboard. */
    document.querySelectorAll<HTMLElement>(".wdp-benefits__grid, .wdp-rev-grid, .wdp-revrail").forEach((el) => {
      whenNear(el, () => {
        if (el.scrollWidth > el.clientWidth + 4) el.tabIndex = 0;
      });
    });

    /*
     * Services and process steps ("flow"): the item crossing the middle of the screen (or hovered, or focused)
     * is the one being read; its photo shows in the frame beside the list (wide screens).
     */
    document.querySelectorAll<HTMLElement>(".wdp-flow").forEach((flow) => {
      const items = Array.from(flow.querySelectorAll<HTMLElement>(".wdp-flow__list > [data-i]"));
      const pics = Array.from(flow.querySelectorAll<HTMLElement>(".wdp-flow__pic"));
      if (!items.length || !pics.length) return;
      let current = -1;
      const set = (i: number) => {
        if (i < 0 || i === current) return;
        current = i;
        items.forEach((el, k) => el.classList.toggle("is-active", k === i));
        pics.forEach((p, k) => (p.dataset.active = k === i ? "true" : "false"));
      };
      flow.classList.add("is-live");
      set(0);
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) set(items.indexOf(e.target as HTMLElement));
        },
        { rootMargin: "-45% 0px -50% 0px" },
      );
      items.forEach((el, k) => {
        io.observe(el);
        el.addEventListener("mouseenter", () => set(k));
        el.addEventListener("focusin", () => set(k));
      });
      cleanups.push(() => io.disconnect());
    });

    /* "Why choose us": the reasons tick as they are read; the ring counts them. */
    document.querySelectorAll<HTMLElement>(".wdp-why").forEach((why) => {
      const items = Array.from(why.querySelectorAll<HTMLElement>(".wdp-why__item"));
      const ring = why.querySelector<HTMLElement>(".wdp-why__ring");
      const count = why.querySelector<HTMLElement>(".wdp-why__count");
      if (!items.length || !ring) return;
      const set = (i: number) => {
        items.forEach((el, k) => {
          el.classList.toggle("is-done", k <= i);
          el.classList.toggle("is-current", k === i);
        });
        ring.style.setProperty("--p", String((i + 1) / items.length));
        if (count) count.textContent = String(i + 1).padStart(2, "0");
      };
      why.classList.add("is-live");
      set(0);
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) set(items.indexOf(e.target as HTMLElement));
        },
        { rootMargin: "-40% 0px -50% 0px" },
      );
      items.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    });

    /* Recent projects (wide screens): a panel opens on hover, focus or tap. */
    document.querySelectorAll<HTMLElement>(".wdp-panels").forEach((wrap) => {
      const panels = Array.from(wrap.querySelectorAll<HTMLElement>(".wdp-project"));
      const open = (p: HTMLElement) => panels.forEach((x) => (x.dataset.active = x === p ? "true" : "false"));
      panels.forEach((p) => {
        p.addEventListener("mouseenter", () => open(p));
        p.addEventListener("focus", () => open(p));
        p.addEventListener("click", () => open(p));
      });
    });

    /*
     * Motion, below the first screen only, and never on anything a visitor acts on: a form, a button,
     * a phone link or any link is on screen from the first frame (a panicking visitor never waits for
     * a call action). Without JS or with reduced motion everything is simply there.
     *  - reveal: text and cards rise in, one after another;
     *  - head: a section head's hairline draws, the heading wipes up, the intro follows;
     *  - photo: a photo fades in while it settles from a slight zoom (never clipped: that would hold back its download);
     *  - stage: decoration only (icons draw, timeline circles fill, lines grow) in a group that may hold links;
     *  - count: a whole number counts up to its own value, then the original text is put back. A rating (5.0) never
     *    counts: on the way it would show a rating the business doesn't have.
     */
    if (!reduce && "IntersectionObserver" in window) {
      const actionable = (el: Element) =>
        el.matches("a, button, input, select, textarea, iframe, form") || !!el.querySelector("a, button, input, select, textarea, iframe, form") || !!el.closest("form");

      const countUp = (el: HTMLElement) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Text | null = null;
        while (walker.nextNode()) {
          if (/\d/.test((walker.currentNode as Text).data)) {
            node = walker.currentNode as Text;
            break;
          }
        }
        if (!node) return;
        const text = node.data;
        const m = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
        if (!m || m[2].includes(".") || m[3].startsWith("/") || m[1].endsWith("/")) return;
        const target = parseFloat(m[2].replace(/,/g, ""));
        if (!(target > 0) || (target >= 1900 && !m[2].includes(","))) return;
        const fmt = (v: number) => m[1] + (m[2].includes(",") ? Math.round(v).toLocaleString("en-US") : Math.round(v)) + m[3];
        el.style.minWidth = `${el.getBoundingClientRect().width}px`;
        // Timed from its own first frame: a busy page's frames can carry a time before "now", and the number would start below zero.
        let t0 = 0;
        const n = node;
        const step = (now: number) => {
          t0 ||= now;
          const p = Math.min(1, (now - t0) / 1700);
          n.data = p < 1 ? fmt(target * (1 - Math.pow(1 - p, 3))) : text;
          if (p < 1) requestAnimationFrame(step);
          else el.style.removeProperty("min-width");
        };
        n.data = fmt(0);
        requestAnimationFrame(step);
      };

      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const el = e.target as HTMLElement;
            io.unobserve(el);
            el.classList.add("is-in");
            if (el.dataset.count !== undefined) countUp(el);
            if (el.classList.contains("wdp-reveal")) {
              // Once in, drop the reveal classes so hover effects use their own timing.
              const d = parseFloat(el.style.getPropertyValue("--d")) || 0;
              window.setTimeout(
                () => {
                  el.classList.remove("wdp-reveal", "wdp-reveal--head", "wdp-reveal--photo", "is-in");
                  el.style.removeProperty("--d");
                },
                2100 + d * 1000,
              );
            }
          }
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
      );

      // Measure first, then write (adding classes between reads would force a layout per element). `scope` is the
      // page, minus the sections below the first screen; each of those runs on its own as it nears the screen.
      const setUp = (scope: ParentNode, within: (el: Element) => boolean) => {
        const jobs: {
          el: HTMLElement;
          cls?: string[];
          d?: number;
          count?: boolean;
        }[] = [];
        const pick = (selector: string, cls: string[], stagger: boolean, skipInside = "", decorOnly = false) => {
          const seen = new Map<Element | null, number>();
          scope.querySelectorAll<HTMLElement>(selector).forEach((el) => {
            if (!within(el)) return;
            const r = el.getBoundingClientRect();
            // Below the first screen; not a card that starts off screen in a swipe strip; not inside a head or photo that reveals itself.
            if (r.top <= fold * 0.95 || r.left >= window.innerWidth || (!decorOnly && actionable(el)) || (skipInside && el.parentElement?.closest(skipInside))) return;
            const i = seen.get(el.parentElement) ?? 0;
            seen.set(el.parentElement, i + 1);
            jobs.push({ el, cls, d: stagger && i ? Math.min(i, 5) * 0.09 : 0 });
          });
        };
        pick(".wdp-section-head", ["wdp-reveal", "wdp-reveal--head"], false);
        pick(".wdp-split__img, .wdp-capacity__media, .wdp-insurance__media, .wdp-flow__stage", ["wdp-reveal", "wdp-reveal--photo"], false);
        pick(
          [
            ".wdp-benefit, .wdp-rev, .wdp-istep, .wdp-step, .wdp-cause, .wdp-cstat, .wdp-abstat, .wdp-proof__item, .wdp-why__item",
            ".wdp-cover2__head, .wdp-cover2__list li, .wdp-help__ticks li, .wdp-help .wdp-kicker, .wdp-help h2, .wdp-help__lead",
            ".wdp-insurance h2, .wdp-insurance__lead, .wdp-insurance__carriers, .wdp-reviews__intro",
            ".wdp-split__body > *, .wdp-capacity__body > :not(.wdp-capacity__stats), .wdp-footer__top h2",
          ].join(", "),
          ["wdp-reveal"],
          true,
          ".wdp-section-head, .wdp-split__img, .wdp-capacity__media, .wdp-insurance__media, .wdp-flow__stage",
        );
        pick(".wdp-benefits__grid, .wdp-causes, .wdp-cmethods, .wdp-steps, .wdp-insurance__steps", ["wdp-stage"], false, "", true);
        scope.querySelectorAll<HTMLElement>(".wdp-proof__num, .wdp-abstat b, .wdp-cstat b").forEach((el) => {
          if (within(el) && el.getBoundingClientRect().top > fold * 0.95) jobs.push({ el, count: true });
        });
        for (const j of jobs) {
          if (j.cls) j.el.classList.add(...j.cls);
          if (j.d) j.el.style.setProperty("--d", `${j.d}s`);
          if (j.count) j.el.dataset.count = "";
          io.observe(j.el);
        }
      };
      setUp(document, (el) => !isLater(sectionOf(el)));
      document.querySelectorAll<HTMLElement>("#main > section").forEach((sec) => {
        if (!isLater(sec)) return;
        whenNear(sec, () => {
          // Already on screen (a jump straight to it): leave it as it is rather than hide what is showing.
          if (sec.getBoundingClientRect().top < window.innerHeight) return;
          setUp(sec, () => true);
        });
      });
      cleanups.push(() => io.disconnect());
    }

    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
