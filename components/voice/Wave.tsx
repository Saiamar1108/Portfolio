"use client";

import { useEffect, useRef } from "react";

/** One line that lies flat in silence and moves while someone speaks. */
export function Wave({ speaking }: { speaking: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const on = useRef(speaking);
  const wake = useRef(() => {});

  useEffect(() => {
    on.current = speaking;
    wake.current();
  }, [speaking]);

  useEffect(() => {
    const el = canvas.current!;
    const pen = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let level = 0;
    let frame = 0;
    let seen = false;
    const draw = (now: number) => {
      frame = 0;
      const { clientWidth: w, clientHeight: h } = el;
      const dpr = Math.min(devicePixelRatio, 2);
      if (el.width !== Math.round(w * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      level += ((on.current && !still ? 1 : 0) - level) * 0.07;
      const t = now / 1000;
      // syllables: the loudness itself rises and falls
      const loud = level * (0.45 + 0.55 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1)));
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, w, h);
      pen.strokeStyle = "#86a8ff";
      pen.lineWidth = 2;
      pen.lineJoin = "round";
      pen.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const edge = Math.sin((Math.PI * x) / w) ** 1.5;
        const y = Math.sin(x * 0.085 - t * 11) * 0.5 + Math.sin(x * 0.19 + t * 7) * 0.3 + Math.sin(x * 0.037 - t * 4) * 0.35;
        pen.lineTo(x, h / 2 + y * edge * loud * h * 0.44);
      }
      pen.stroke();
      if (seen && (on.current || level > 0.01) && !still) ask();
    };
    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };
    wake.current = ask;
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      ask();
    });
    watch.observe(el);
    const size = new ResizeObserver(ask);
    size.observe(el);
    return () => {
      watch.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, []);

  return <canvas ref={canvas} className="block h-16 w-full" aria-hidden />;
}
