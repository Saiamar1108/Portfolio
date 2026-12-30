"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * All choreography lives here, driven by data attributes, so sections stay
 * plain server components and look complete without JS.
 *
 *   data-hero*    one entrance on load: photo, the rest (the name
 *                 gathers itself: components/hero/pieces.ts)
 *   data-drift    the photo leans a little with the mouse
 *   data-projects*  the title zooms in and becomes the first project's page
 *   data-scene*   project stories played by scrolling (see scenes.tsx)
 *   data-draw*    architecture diagram drawn from browser to database
 *   data-climb-chart  a rating line climbs contest by contest while the
 *                 number counts along (components/ratings)
 *   data-stage    case study: screens tilt upright and fan out
 *   data-flight   case study: a camera flies through the real screens
 *   data-lift     the experience cards
 *   data-rise     section titles; data-rule their dividing lines
 *
 * Lenis eases wheel scrolling for the whole page; touch stays native.
 * Sheets sliding over each other is CSS only (`sink` in globals.css).
 * Large screens hold a scene with CSS `position: sticky` (globals.css),
 * so there are no ScrollTrigger pins to measure or jump.
 *
 * Render it as the last child of a page (not in the root layout) so its
 * effect runs after that page's markup has hydrated.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        // keep in step with the .scene rules in globals.css
        held: "(min-width: 1024px) and (min-height: 660px)",
      },
      (ctx) => {
        const { motion, held } = ctx.conditions as { motion: boolean; held: boolean };
        if (!motion) {
          root.classList.add("motion-ready");
          return;
        }
        // a resize re-runs this block; the entrance plays only once
        if (root.classList.contains("motion-ready")) {
          gsap.set("[data-hero]", { opacity: 1 });
        } else enter(root);
        reveal();

        openProjects();
        gsap.utils.toArray<HTMLElement>("[data-scene]").forEach((s) => playScene(s, held));
        gsap.utils.toArray<HTMLElement>("[data-draw]").forEach(drawDiagram);
        gsap.utils.toArray<HTMLElement>("[data-stage]").forEach(raiseStage);
        const flights = gsap.utils.toArray<HTMLElement>("[data-flight]");
        const landings = held ? flights.map(fly) : [];
        if (!held) gsap.utils.toArray<HTMLElement>("[data-close-up]").forEach(zoomIn);
        const stopScroll = smoothScroll();
        const stopDrift = drift();
        return () => {
          stopScroll();
          stopDrift?.();
          landings.forEach((land) => land?.());
        };
      },
    );

    // the web font changes line breaks, and with them every trigger position
    let live = true;
    document.fonts?.ready.then(() => live && ScrollTrigger.refresh());
    return () => {
      live = false;
      mm.revert();
    };
  }, []);

  return null;
}

/** Runs on GSAP's clock, so the page and the scenes move in the same frame. */
function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.085 });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // Links to a section of this page glide there too. Next's Link does
  // nothing once the click is prevented.
  const onClick = (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest?.("a");
    if (!link?.hash || link.origin !== location.origin || link.pathname !== location.pathname) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    // keep keyboard and screen reader users in step with the view
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  document.addEventListener("click", onClick, true);

  return () => {
    document.removeEventListener("click", onClick, true);
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}

/** The photo leans a few pixels away from the mouse. */
function drift() {
  const photo = document.querySelector<HTMLElement>("[data-drift]");
  if (!photo || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  gsap.set(photo, { scale: 1.03 });
  const x = gsap.quickTo(photo, "x", { duration: 1.4, ease: "power3.out" });
  const y = gsap.quickTo(photo, "y", { duration: 1.4, ease: "power3.out" });
  const lean = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || scrollY > innerHeight) return;
    x((0.5 - e.clientX / innerWidth) * 16);
    y((0.5 - e.clientY / innerHeight) * 10);
  };
  addEventListener("pointermove", lean, { passive: true });
  return () => removeEventListener("pointermove", lean);
}

function enter(root: HTMLElement) {
  const photo = document.querySelector<HTMLElement>("[data-hero-portrait]");
  const rest = gsap.utils.toArray<HTMLElement>("[data-hero]").filter((el) => el !== photo);
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  if (photo) {
    tl.fromTo(
      photo,
      { opacity: 0, scale: 1.06, transformOrigin: "50% 40%" },
      { opacity: 1, scale: 1, duration: 2 },
      0.1,
    );
  }
  if (rest.length) tl.fromTo(rest, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, photo ? 1.5 : 0.2); // after the name has gathered
  root.classList.add("motion-ready");
}

/** Fly into the "j" of "Projects" until its colour is all there is. */
function openProjects() {
  const section = document.querySelector<HTMLElement>("[data-projects]");
  if (!section) return;
  const stage = section.querySelector<HTMLElement>("[data-projects-stage]")!;
  const word = section.querySelector<HTMLElement>("[data-projects-word]")!;
  const eye = section.querySelector<HTMLElement>("[data-projects-eye]")!;
  // offsets, not rects: they ignore the zoom while it is running
  const eyeX = () => eye.offsetLeft + eye.offsetWidth * 0.62;
  const aim = () => gsap.set(word, { transformOrigin: `${eyeX()}px 58%` });
  aim();
  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        // the first project starts to slide in where this ends (globals.css)
        end: () => `+=${innerHeight * 1.1}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onRefresh: aim,
      },
    })
    .to("[data-projects-note]", { opacity: 0, y: 40, duration: 0.22 }, 0)
    .to(word, { x: () => word.offsetWidth / 2 - eyeX(), duration: 0.6, ease: "sine.inOut" }, 0)
    .to(word, { scale: 22, duration: 1, ease: "power3.in" }, 0)
    .to(stage, { backgroundColor: "#f5f6f8", duration: 0.3, ease: "sine.inOut" }, 0.6);
}

/** Where a piece of a scene comes from. */
const FROM: Record<string, gsap.TweenVars> = {
  print: { clipPath: "inset(0% -5% 100% -5%)", y: -40 },
  left: { opacity: 0, x: -60 },
  right: { opacity: 0, x: 80 },
  below: { opacity: 0, y: 70 },
  fade: { opacity: 0 },
};
const REST: gsap.TweenVars = { opacity: 1, x: 0, y: 0 };

/**
 * One time unit per step. Movement fills most of the unit and eases at both
 * ends, and `scrub` lets the picture glide after the scroll, so uneven
 * wheel steps never show.
 */
function playScene(scene: HTMLElement, held: boolean) {
  const q = gsap.utils.selector(scene);
  const steps = q("[data-scene-step]") as HTMLElement[];
  const picture = scene.querySelector<HTMLElement>("[data-scene-picture]");
  if (!steps.length || !picture) return;
  const CHANGE = 0.8;

  const tl = gsap.timeline({
    defaults: { ease: "sine.inOut", duration: CHANGE },
    scrollTrigger: {
      trigger: held ? scene : picture,
      start: held ? "top 45%" : "top 85%",
      end: held ? "bottom bottom" : "center 40%",
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });

  // on phones the steps have scrolled away before the picture plays
  if (held) {
    steps.forEach((s, i) => {
      gsap.set(s, { "--played": 0 });
      tl.to(s, { "--played": 1, duration: 1, ease: "none" }, i);
    });
  }

  const beats = new Map<string, number>();
  (q("[data-at]") as HTMLElement[]).forEach((el) => {
    const at = el.dataset.at!;
    const from = el.dataset.from ?? "below";
    const nth = from === "fade" ? 0 : (beats.get(at) ?? 0);
    if (from !== "fade") beats.set(at, nth + 1);
    gsap.set(el, FROM[from]);
    const to = from === "print" ? { clipPath: "inset(0% -5% 0% -5%)", y: 0 } : REST;
    // a fade marks an arrival, so it waits for the movement to land
    const start = from === "fade" ? 0.7 : nth * 0.3;
    tl.to(el, { ...to, duration: from === "fade" ? 0.3 : nth ? 0.5 : CHANGE }, Number(at) + start);
  });

  // values roll over like a counter
  (q("[data-swap]") as HTMLElement[]).forEach((el) => {
    const values = Array.from(el.children);
    const first = Number(el.dataset.swap);
    gsap.set(values, { opacity: 1, yPercent: (i: number) => (i === 0 ? 0 : 110) });
    values.slice(1).forEach((v, i) => {
      tl.to(values[i], { yPercent: -110, duration: 0.55 }, first + i + 0.15);
      tl.to(v, { yPercent: 0, duration: 0.55 }, first + i + 0.15);
    });
  });

  (q("[data-bar]") as HTMLElement[]).forEach((el) => {
    gsap.set(el, { scaleX: Number(el.dataset.bar) });
    tl.to(el, { scaleX: 1 }, 1);
  });

  (q("[data-travel]") as HTMLElement[]).forEach((el) => {
    const at = el.dataset.travel!.split(",").map(Number);
    const fill = q("[data-fill]");
    // the marker is exactly one desk wide, so 100% is one desk
    gsap.set(el, { xPercent: at.length * -100 });
    gsap.set(fill, { scaleX: 0 });
    at.forEach((t, i) => {
      tl.to(el, { xPercent: (i + 1 - at.length) * 100 }, t);
      tl.to(fill, { scaleX: (i + 1) / at.length }, t);
    });
  });

  // hold the finished picture for the last beat
  tl.set({}, {}, steps.length);
}

/** Plays once: the line is drawn, led by a dot, and the number follows it. */
function climb(chart: HTMLElement) {
  const line = chart.querySelector<HTMLElement>("[data-climb-line]");
  const lead = chart.querySelector<HTMLElement>("[data-climb-lead]");
  const number = chart.querySelector<HTMLElement>("[data-climb-number]");
  const points = JSON.parse(chart.dataset.climbChart!) as [x: number, y: number, rating: number][];
  if (!line || !lead || !number || points.length < 2) return;

  const show = (progress: number) => {
    const at = progress * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(at));
    const [a, b, f] = [points[i], points[i + 1], at - i];
    const mix = (k: 0 | 1 | 2) => a[k] + (b[k] - a[k]) * f;
    line.style.clipPath = `inset(-20% ${100 - mix(0)}% -20% -5%)`;
    lead.style.left = `${mix(0)}%`;
    lead.style.top = `${mix(1)}%`;
    number.textContent = String(Math.round(mix(2)));
  };
  const state = { progress: 0 };
  show(0);
  gsap.to(state, {
    progress: 1,
    duration: 2.6,
    ease: "power2.inOut",
    scrollTrigger: { trigger: chart, start: "top 90%", once: true },
    onUpdate: () => show(state.progress),
    onComplete: () => {
      line.style.clipPath = "";
    },
  });
}

/** Section titles rise out of their baseline; dividing lines draw across. */
function reveal() {
  gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(0% 0% 100% 0%)", y: 70 },
      {
        clipPath: "inset(-10% -5% -25% -5%)",
        y: 0,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      },
    );
  });
  gsap.utils.toArray<HTMLElement>("[data-climb-chart]").forEach(climb);

  // cards glide up into place, neighbours one after the other
  const cards = gsap.utils.toArray<HTMLElement>("[data-lift]");
  if (cards.length) {
    gsap.set(cards, { y: 80, opacity: 0 });
    ScrollTrigger.batch(cards, {
      start: "top 100%",
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: 0.12 }),
    });
  }
  gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((el) => {
    gsap.fromTo(
      el,
      { "--drawn": 0 },
      { "--drawn": 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
    );
  });
}

/** The main screen leans back, then stands up while the others slide out. */
function raiseStage(stage: HTMLElement) {
  const q = gsap.utils.selector(stage);
  const scrollTrigger = { trigger: stage, start: "top 85%", end: "center 55%", scrub: 0.6 };
  const tl = gsap.timeline({ defaults: { ease: "sine.inOut", duration: 1 }, scrollTrigger });
  tl.fromTo(q("[data-stage-main]"), { rotationX: 32, y: 60, scale: 0.86, transformOrigin: "50% 100%" }, { rotationX: 0, y: 0, scale: 1 }, 0);
  (q("[data-stage-side]") as HTMLElement[]).forEach((el, i) => {
    const side = i ? 1 : -1;
    tl.fromTo(
      el,
      { xPercent: side * -46, rotationY: 0, rotationX: 32, scale: 0.8, opacity: 0 },
      { xPercent: 0, rotationY: side * -16, rotationX: 0, scale: 1, opacity: 1 },
      0.15,
    );
  });
}

/** Where each screen hangs, in vw and degrees. */
const HANGING = [
  { x: 0, y: 0, z: 0, rx: 5, ry: -16 },
  { x: 118, y: 44, z: -50, rx: -7, ry: 28 },
  { x: 30, y: 104, z: 25, rx: 9, ry: -24 },
  { x: 160, y: 132, z: -25, rx: -6, ry: 18 },
];
const PERSPECTIVE = 120; // vw, as in globals.css

/**
 * One continuous camera move through the screens. The camera is a plain
 * object the timeline tweens; `draw` turns it into the one transform that
 * moves the whole world, so each frame writes a single style.
 * Each stop: pull back, turn and travel, dive in, then lift the detail.
 */
function fly(flight: HTMLElement) {
  const q = gsap.utils.selector(flight);
  const view = flight.querySelector<HTMLElement>(".flight-view");
  const world = flight.querySelector<HTMLElement>("[data-flight-world]");
  const screens = q("[data-flight-screen]") as HTMLElement[];
  const texts = q("[data-flight-stop]") as HTMLElement[];
  const stops = JSON.parse(flight.dataset.flight!) as {
    screen: number;
    area: { x: number; y: number; w: number; h: number };
  }[];
  if (!view || !world || !screens.length) return;

  screens.forEach((el, i) => {
    const h = HANGING[i % HANGING.length];
    el.style.transform = `translate3d(${h.x}vw, ${h.y}vw, ${h.z}vw) rotateX(${h.rx}deg) rotateY(${h.ry}deg)`;
  });

  // have every picture ready before the camera reaches it
  world.querySelectorAll("img").forEach((img) => {
    img.loading = "eager";
    img.decode().catch(() => {});
  });

  // from far enough away to see them all
  const mid = screens.reduce(
    (m, _, i) => ({ x: m.x + HANGING[i % 4].x / screens.length, y: m.y + HANGING[i % 4].y / screens.length }),
    { x: 0, y: 0 },
  );
  const wide = { x: mid.x, y: mid.y, z: 0, rx: 10, ry: -20, fx: 48, fy: 8, back: 290 };
  const cam = { ...wide, ry: -46, rx: 20, back: 330 };
  const lean = { x: 0, y: 0 };
  const draw = () => {
    world.style.transform =
      `translate3d(0, 0, ${-cam.back}vw) rotateX(${lean.y}deg) rotateY(${lean.x}deg) ` +
      `translate3d(${-cam.fx}vw, ${-cam.fy}vw, 0) rotateY(${-cam.ry}deg) rotateX(${-cam.rx}deg) ` +
      `translate3d(${-cam.x}vw, ${-cam.y}vw, ${-cam.z}vw)`;
  };

  // distance at which a stop's detail fills its half of the view
  const distance = (a: { w: number; h: number }) => {
    const tall = (view.clientHeight / view.clientWidth) * 100; // view height in vw
    const scale = Math.min(1.35, 50 / a.w, (tall * 0.62) / (a.h * 0.625));
    return PERSPECTIVE * (1 / scale - 1);
  };

  const INTRO = 0.7;
  const tl = gsap.timeline({
    defaults: { ease: "sine.inOut" },
    onUpdate: draw,
    scrollTrigger: { trigger: flight, start: "top 85%", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true },
  });
  const shade = q("[data-flight-shade]");
  gsap.set(texts, { opacity: 0, y: 70 });
  tl.to(cam, { ry: wide.ry, rx: wide.rx, back: wide.back, duration: INTRO, ease: "sine.out" }, 0);

  stops.forEach((s, k) => {
    const at = INTRO + k;
    const { area } = s;
    const hang = HANGING[s.screen % HANGING.length];
    const same = k > 0 && stops[k - 1].screen === s.screen;
    const lifted = q(`[data-flight-lift="${k}"]`);
    const dim = screens[s.screen].querySelector("[data-flight-dim]");

    tl.to(
      cam,
      { ...hang, fx: area.x + area.w / 2 - 50, fy: (area.y + area.h / 2 - 50) * 0.625, duration: 0.56 },
      at,
    );
    if (k > 0) {
      const apex = () => Math.max(distance(area), distance(stops[k - 1].area)) + (same ? 25 : 95);
      tl.to(cam, { back: apex, duration: 0.26 }, at);
      tl.to(cam, { back: () => distance(area), duration: 0.32 }, at + 0.26);
    } else {
      tl.to(cam, { back: () => distance(area), duration: 0.56 }, at);
    }

    tl.set(lifted, { opacity: 1 }, at + 0.46);
    tl.fromTo(lifted, { z: 0 }, { z: "7vw", duration: 0.24, ease: "power2.out", immediateRender: false }, at + 0.47);
    tl.to(dim, { opacity: 0.55, duration: 0.24 }, at + 0.47);
    tl.to(shade, { opacity: 1, duration: 0.24 }, at + 0.3);
    tl.to(texts[k], { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }, at + 0.36);

    tl.to(lifted, { z: 0, duration: 0.14 }, at + 0.94);
    tl.to(dim, { opacity: 0, duration: 0.14 }, at + 0.94);
    tl.set(lifted, { opacity: 0 }, at + 1.08);
    tl.to(texts[k], { opacity: 0, y: -70, duration: 0.14, ease: "power2.in" }, at + 0.9);
    tl.to(shade, { opacity: 0, duration: 0.18 }, at + 1.0);
  });

  // leave as we came: step back until every screen is in view again
  tl.to(cam, { ...wide, ry: 16, duration: 0.55 }, INTRO + stops.length + 0.02);
  draw();

  // the whole space leans a little towards the mouse
  const leanTo = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    gsap.to(lean, {
      x: (e.clientX / innerWidth - 0.5) * 7,
      y: (0.5 - e.clientY / innerHeight) * 5,
      duration: 1.1,
      ease: "power2.out",
      overwrite: true,
      onUpdate: draw,
    });
  };
  view.addEventListener("pointermove", leanTo);
  return () => {
    view.removeEventListener("pointermove", leanTo);
    gsap.killTweensOf(lean);
    world.style.transform = "";
  };
}

/** Phones: each close-up starts as the whole screen and zooms to its detail. */
function zoomIn(image: HTMLElement) {
  const target = image.style.transform;
  gsap.fromTo(
    image,
    { transform: "translate(0%, 0%) scale(1)" },
    {
      transform: target,
      ease: "sine.inOut",
      scrollTrigger: { trigger: image.parentElement, start: "top 75%", end: "center 45%", scrub: 0.6 },
    },
  );
}

/** Stages light up in order, joined by a line that grows with the scroll. */
function drawDiagram(diagram: HTMLElement) {
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: diagram, start: "top 75%", end: "bottom 65%", scrub: 0.6 },
  });
  diagram.querySelectorAll<HTMLElement>("[data-draw-stage]").forEach((stage) => {
    const line = stage.querySelector("[data-draw-line]");
    tl.fromTo(stage.querySelector("[data-draw-nodes]"), { opacity: 0.25 }, { opacity: 1, duration: 0.5 });
    if (line) tl.fromTo(line, { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.5 });
  });
}
