"use client";

import { useEffect, useRef } from "react";

/**
 * Each part of the name with the font width that makes both lines equally
 * long, so they sit as one block. Measured; it holds at every size.
 */
const LINES = [
  { text: "Sai Amar", width: 109 },
  { text: "Chaitanya", width: 100 },
];
const WEIGHT = 600;

/**
 * The name as living type. Letters near the pointer open up and gain weight,
 * the others make room, and each line keeps its length. One wave runs through
 * after the entrance, so touch screens see it too.
 */
export function Name() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = ref.current!;
    const lines = [...root.querySelectorAll<HTMLElement>("[data-name-line]")].map((el, i) => ({
      el,
      base: LINES[i].width,
      full: 0,
      shift: 0,
      letters: [...el.children].map((node) => ({ node: node as HTMLElement, mid: 0, near: 0 })),
    }));
    let box = root.getBoundingClientRect();
    let at: { x: number; y: number } | null = null;
    let frame = 0;
    let wave = 0;

    const rest = () => {
      for (const l of lines) {
        l.shift = 0;
        for (const c of l.letters) c.node.style.fontVariationSettings = "";
      }
    };
    /** Positions at rest; everything is worked out from these. */
    const measure = () => {
      rest();
      box = root.getBoundingClientRect();
      for (const l of lines) {
        l.full = l.el.offsetWidth;
        const left = l.el.getBoundingClientRect().left;
        for (const c of l.letters) {
          const r = c.node.getBoundingClientRect();
          c.mid = r.left - left + r.width / 2;
        }
      }
    };

    const draw = () => {
      frame = 0;
      const reach = box.width * 0.3;
      let moving = false;
      lines.forEach((l, i) => {
        const y = ((i + 0.5) * box.height) / lines.length;
        let awake = false;
        for (const c of l.letters) {
          const d = at ? Math.hypot(at.x - c.mid, (at.y - y) * 0.8) / reach : 9;
          const goal = Math.exp(-d * d);
          c.near += (goal - c.near) * 0.14;
          if (Math.abs(goal - c.near) > 0.004) moving = true;
          if (c.near > 0.004) awake = true;
        }
        if (!awake) {
          l.shift = 0;
          for (const c of l.letters) c.node.style.fontVariationSettings = "";
          return;
        }
        const most = Math.max(...l.letters.map((c) => c.near));
        const set = () => {
          for (const c of l.letters) {
            const width = Math.min(125, Math.max(75, l.base + l.shift + c.near * 30));
            const weight = WEIGHT + c.near * 200 - (most - c.near) * 200;
            c.node.style.fontVariationSettings = `"wght" ${weight.toFixed(0)}, "wdth" ${width.toFixed(1)}`;
          }
        };
        // the far letters narrow until the line is as long as it was
        for (let pass = 0; pass < 2; pass++) {
          set();
          l.shift = Math.max(-40, Math.min(20, l.shift - ((l.el.offsetWidth - l.full) / l.full) * 130));
        }
        set();
      });
      if (moving || wave) wake();
    };
    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      if (wave) return;
      box = root.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      const near = x > -box.width * 0.4 && x < box.width * 1.4 && y > -box.height * 0.6 && y < box.height * 1.6;
      if (!near && !at) return;
      at = near ? { x, y } : null;
      wake();
    };
    const leave = () => {
      at = null;
      wake();
    };

    let live = true;
    let timer = 0;
    document.fonts.ready.then(() => {
      if (!live) return;
      measure();
      timer = window.setTimeout(() => {
        const start = performance.now();
        const run = (now: number) => {
          const t = (now - start) / 1500;
          at = t < 1 ? { x: box.width * (t * 1.5 - 0.25), y: box.height / 2 } : null;
          wave = t < 1 ? requestAnimationFrame(run) : 0;
          wake();
        };
        wave = requestAnimationFrame(run);
      }, 1200);
    });
    let wide = innerWidth;
    const resize = () => {
      if (innerWidth === wide) return;
      wide = innerWidth;
      measure();
    };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("resize", resize);
    return () => {
      live = false;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(wave);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <span className="sr-only">{LINES.map((l) => l.text).join(" ")}</span>
      <span ref={ref} aria-hidden className="block w-fit cursor-default select-none">
        {LINES.map((l, i) => (
          <span key={l.text} className={`block overflow-hidden pb-[0.2em] ${i ? "-mt-[0.26em]" : ""}`}>
            <span className="block" data-hero data-hero-line>
              <span className="inline-block whitespace-pre" data-name-line style={{ fontVariationSettings: `"wdth" ${l.width}` }}>
                {[...l.text].map((c, k) => (
                  <span key={k}>{c}</span>
                ))}
              </span>
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
