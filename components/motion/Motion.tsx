"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * All scroll choreography lives here and is driven by data attributes,
 * so sections stay plain server components and look complete without JS.
 *
 *   data-hero          entrance timeline on load
 *   data-hero-line     heading line rising from a mask
 *   data-hero-portrait portrait wipe + gentle scale on scroll
 *   data-reveal        fade/rise once when scrolled into view
 *   data-split         heading lines rise from a mask
 *   data-words         paragraph words brighten with scroll
 *   data-mask          clip-path wipe for images and schematics
 *   data-parallax      subtle vertical drift inside its frame
 *   data-timeline*     drawn rail + sequential entries
 *   data-skill*        grouped stagger
 *   data-progress      page scroll progress bar
 *   data-rule          section rules drawn left to right
 *   data-drift         hero name lines part horizontally on scroll
 *   data-marquee       accent band rows slide with scroll (±1 = direction)
 *   data-stagger       children rise one after another
 *   data-chars         characters rise from a mask (footer wordmark)
 *   data-contact*      closing sequence
 *   data-zoom*         typography zoom transition (see ZoomTransition.tsx)
 *
 * The only pin is the desktop zoom transition, and it is short; nothing
 * scrolls horizontally.
 *
 * Render it as the last child of a page (not in the root layout) so its
 * effect runs after that page's markup has hydrated.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) {
            root.classList.add("motion-ready");
            return;
          }

          // ---- Hero entrance -------------------------------------------
          const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]");
          const portrait = document.querySelector<HTMLElement>("[data-hero-portrait]");
          const rest = gsap.utils
            .toArray<HTMLElement>("[data-hero]")
            .filter((el) => !el.hasAttribute("data-hero-line") && el !== portrait);

          const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (portrait) {
            // soft rise and settle; the photo is masked, so no hard wipe edge
            tl.fromTo(
              portrait,
              { opacity: 0, y: 40, scale: 1.05, transformOrigin: "50% 100%" },
              { opacity: 1, y: 0, scale: 1, duration: 1.6, ease: "power3.out" },
              0.1,
            );
          }
          tl.fromTo(lines, { opacity: 1, yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.1 }, 0.25);
          tl.fromTo(rest, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07 }, 0.5);
          root.classList.add("motion-ready");

          // Scroll: a separate wrapper so it never fights the entrance tween.
          const portraitScroll = document.querySelector<HTMLElement>("[data-portrait-scroll]");
          if (portraitScroll) {
            gsap.to(portraitScroll, {
              yPercent: desktop ? 10 : 5,
              scale: desktop ? 0.93 : 0.97,
              transformOrigin: "50% 100%",
              ease: "none",
              scrollTrigger: {
                trigger: "[data-hero-section]",
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            });
          }

          // ---- Typography zoom transitions -------------------------------
          gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((stage) => {
            if (desktop) zoomPinned(stage);
            else zoomSimple(stage);
          });

          // ---- Generic reveals ------------------------------------------
          const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
          gsap.set(reveals, { opacity: 0, y: 18 });
          ScrollTrigger.batch(reveals, {
            start: "top 90%",
            once: true,
            onEnter: (els) =>
              gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "power2.out", overwrite: true }),
          });

          gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
            SplitText.create(el, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 100,
                  duration: 1,
                  stagger: 0.08,
                  ease: "power3.out",
                  scrollTrigger: { trigger: el, start: "top 88%", once: true },
                }),
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
            SplitText.create(el, {
              type: "words",
              autoSplit: true,
              onSplit: (self) =>
                gsap.fromTo(
                  self.words,
                  { opacity: 0.18 },
                  {
                    opacity: 1,
                    stagger: 0.05,
                    ease: "none",
                    scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
                  },
                ),
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-mask]").forEach((el) => {
            gsap.fromTo(
              el,
              { clipPath: "inset(0% 0% 100% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.2,
                ease: "power4.inOut",
                clearProps: "clipPath",
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
              },
            );
          });

          // scale is animated here too: GSAP owns `transform`, so a CSS
          // scale class on the same element would be overridden.
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            gsap.fromTo(
              el,
              { yPercent: -5, scale: 1.12 },
              {
                yPercent: 5,
                scale: 1.12,
                ease: "none",
                scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
              },
            );
          });

          // ---- Page progress, rules, drift, marquee ----------------------
          const progress = document.querySelector<HTMLElement>("[data-progress]");
          if (progress) {
            gsap.fromTo(
              progress,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 },
              },
            );
          }

          gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((el) => {
            gsap.fromTo(
              el,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 1.4,
                ease: "power3.inOut",
                scrollTrigger: { trigger: el, start: "top 92%", once: true },
              },
            );
          });

          if (desktop) {
            gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
              const dir = Number(el.dataset.drift) || 1;
              gsap.to(el, {
                x: () => dir * window.innerWidth * 0.06,
                ease: "none",
                scrollTrigger: {
                  trigger: "[data-hero-section]",
                  start: "top top",
                  end: "bottom top",
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                },
              });
            });
          }

          gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((row) => {
            const dir = Number(row.dataset.marquee) || -1;
            gsap.fromTo(
              row,
              { xPercent: dir < 0 ? 0 : -18 },
              {
                xPercent: dir < 0 ? -18 : 0,
                ease: "none",
                scrollTrigger: {
                  trigger: row.closest("[data-marquee-band]") ?? row,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.4,
                },
              },
            );
          });

          gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
            gsap.from(el.children, {
              opacity: 0,
              y: 16,
              duration: 0.7,
              stagger: 0.08,
              ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-chars]").forEach((el) => {
            SplitText.create(el, {
              type: "chars",
              mask: "chars",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.chars, {
                  yPercent: 110,
                  duration: 0.9,
                  stagger: 0.025,
                  ease: "power3.out",
                  scrollTrigger: { trigger: el, start: "top 95%", once: true },
                }),
            });
          });

          // ---- Experience timeline --------------------------------------
          const timeline = document.querySelector<HTMLElement>("[data-timeline]");
          if (timeline) {
            gsap.fromTo(
              "[data-timeline-line]",
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: { trigger: timeline, start: "top 75%", end: "bottom 65%", scrub: 0.5 },
              },
            );
            gsap.utils.toArray<HTMLElement>("[data-timeline-item]").forEach((item) => {
              gsap.from(item.children, {
                opacity: 0,
                y: 12,
                duration: 0.7,
                stagger: 0.06,
                ease: "power2.out",
                scrollTrigger: { trigger: item, start: "top 80%", once: true },
              });
            });
          }

          // ---- Skills ------------------------------------------------------
          const groups = gsap.utils.toArray<HTMLElement>("[data-skill-group]");
          gsap.set(groups, { opacity: 0, y: 40 });
          ScrollTrigger.batch(groups, {
            start: "top 90%",
            once: true,
            onEnter: (els) =>
              gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", overwrite: true }),
          });
          groups.forEach((group) => {
            gsap.from(group.querySelectorAll("[data-skill]"), {
              opacity: 0,
              y: 10,
              duration: 0.6,
              stagger: 0.05,
              ease: "power2.out",
              scrollTrigger: { trigger: group, start: "top 85%", once: true },
            });
          });

          // ---- Contact -------------------------------------------------------
          const contactTitle = document.querySelector<HTMLElement>("[data-contact-title]");
          if (contactTitle) {
            gsap.fromTo(
              contactTitle,
              { scale: 0.94, transformOrigin: "0% 100%" },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: { trigger: contactTitle, start: "top bottom", end: "bottom 60%", scrub: 0.5 },
              },
            );
            SplitText.create(contactTitle, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 105,
                  duration: 1.1,
                  stagger: 0.12,
                  ease: "power4.out",
                  scrollTrigger: { trigger: contactTitle, start: "top 85%", once: true },
                }),
            });
            gsap.from("[data-contact-link]", {
              opacity: 0,
              y: 16,
              duration: 0.7,
              stagger: 0.08,
              ease: "power2.out",
              scrollTrigger: { trigger: "[data-contact-link]", start: "top 92%", once: true },
            });
          }
        },
      );
      ScrollTrigger.refresh();
    };

    // Wait for webfonts so line splits are measured with the real metrics.
    if (document.fonts?.status === "loaded") run();
    else document.fonts.ready.then(run);

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  return null;
}

/**
 * Desktop: pin the stage and zoom the heading through the counter of its
 * focus letter. One progress value drives everything, so scrubbing back
 * up replays it exactly in reverse.
 */
function zoomPinned(stage: HTMLElement) {
  const text = stage.querySelector<HTMLElement>("[data-zoom-text]");
  const focus = stage.querySelector<HTMLElement>("[data-zoom-focus]");
  const panel = stage.querySelector<HTMLElement>("[data-zoom-panel]");
  const label = stage.querySelector<HTMLElement>("[data-zoom-label]");
  if (!text || !focus || !panel) return;

  const zoomEase = gsap.parseEase("sine.inOut");
  const openEase = gsap.parseEase("power2.out");
  // geometry of the untransformed heading, relative to the stage:
  // f = centre of the focus letter's counter, r = its radii
  const g = { fx: 0, fy: 0, rx: 1, ry: 1, maxS: 1, W: 0, H: 0, to: "" };
  const state = { p: 0 };

  const measure = () => {
    text.style.transform = "none";
    const s = stage.getBoundingClientRect();
    const t = text.getBoundingClientRect();
    const f = focus.getBoundingClientRect();
    const counter = measureCounter(focus);
    const cx = f.left + counter.x;
    const cy = f.top + counter.y;
    g.to = getComputedStyle(panel).backgroundColor;
    g.W = s.width;
    g.H = s.height;
    g.fx = cx - s.left;
    g.fy = cy - s.top;
    // a little inside the counter so the strokes stay crisp around it
    g.rx = counter.rx * 0.9;
    g.ry = counter.ry * 0.9;
    // scale at which the opening covers the whole stage once centred
    g.maxS = Math.hypot(g.W / 2 / g.rx, g.H / 2 / g.ry) * 1.06;
    text.style.transformOrigin = `${cx - t.left}px ${cy - t.top}px`;
  };

  const render = () => {
    const p = state.p;
    const z = zoomEase(Math.min(p / 0.9, 1)); // hold the last 10% fully open
    const s = Math.pow(g.maxS, z); // exponential: reads as a constant-speed push
    const dx = (g.W / 2 - g.fx) * z;
    const dy = (g.H / 2 - g.fy) * z;
    text.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    const k = s * openEase(Math.min(p / 0.22, 1));
    panel.style.clipPath = `ellipse(${g.rx * k}px ${g.ry * k}px at ${g.fx + dx}px ${g.fy + dy}px)`;
    if (label) label.style.opacity = String(1 - Math.min(p / 0.12, 1));
    // once covered, take the next colour on the stage itself, so no ink
    // shows along the sub-pixel seam with the next section
    stage.style.backgroundColor = z >= 1 ? g.to : "";
  };

  gsap.to(state, {
    p: 1,
    ease: "none",
    onUpdate: render,
    scrollTrigger: {
      trigger: stage,
      start: "top top",
      end: "+=130%",
      pin: true,
      scrub: 0.7,
      refreshPriority: 1,
      onRefresh: () => {
        measure();
        render();
      },
    },
  });
}

/** Small screens: no pin. The heading eases up and the next colour rises from below. */
function zoomSimple(stage: HTMLElement) {
  const text = stage.querySelector<HTMLElement>("[data-zoom-text]");
  const panel = stage.querySelector<HTMLElement>("[data-zoom-panel]");
  if (!text || !panel) return;
  const scrollTrigger = { trigger: stage, start: "top 75%", end: "bottom top", scrub: 0.5 };
  gsap.fromTo(text, { scale: 0.92, y: 0 }, { scale: 1.3, y: "-12vh", ease: "none", scrollTrigger });
  gsap.fromTo(
    panel,
    { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", ease: "power1.in", scrollTrigger },
  );
}

/**
 * Find the counter (inner space) of a letter such as "o": draw the glyph
 * on a canvas and walk out from its centre until ink is hit. Returns the
 * counter centre relative to the element's inline box, and its radii.
 */
function measureCounter(el: HTMLElement) {
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize);
  const rect = el.getBoundingClientRect();
  const fallback = { x: rect.width / 2, y: rect.height * 0.62, rx: rect.width * 0.25, ry: rect.width * 0.25 };
  const S = 200; // measure at a fixed size, then scale
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S * 2;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return fallback;
  // the computed `font` shorthand can be empty, so build it from parts
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${S}px ${cs.fontFamily}`;
  const ch = el.textContent ?? "o";
  const m = ctx.measureText(ch);
  const ox = S / 2;
  const base = S * 1.5;
  ctx.fillText(ch, ox, base);
  const data = ctx.getImageData(0, 0, S * 2, S * 2).data;
  const inked = (x: number, y: number) => data[(Math.round(y) * S * 2 + Math.round(x)) * 4 + 3] > 128;
  const gx = ox + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  const gy = base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  if (inked(gx, gy)) return fallback; // no counter at the centre
  const walk = (dx: number, dy: number) => {
    let n = 0;
    while (n < S && !inked(gx + dx * n, gy + dy * n)) n++;
    return n;
  };
  const [l, r, u, d] = [walk(-1, 0), walk(1, 0), walk(0, -1), walk(0, 1)];
  const k = size / S;
  return {
    x: (gx - ox + (r - l) / 2) * k,
    y: (m.fontBoundingBoxAscent - (base - gy) + (d - u) / 2) * k,
    rx: ((l + r) / 2) * k,
    ry: ((u + d) / 2) * k,
  };
}
