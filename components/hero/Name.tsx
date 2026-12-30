"use client";

import { useEffect, useRef } from "react";
import { createPieces } from "./pieces";

/**
 * Each line with the size that makes both equally long, so the name sits as
 * one block. Measured in Gloock (4.014 and 4.516 em); it holds at every size.
 */
const LINES = [
  { text: "Sai Amar", size: 1.125 },
  { text: "Chaitanya", size: 1 },
];

/**
 * The name, gathered from pieces of the projects (pieces.ts) on the canvas
 * behind the opening's text. With reduced motion, or without JS, it is
 * plain type.
 */
export function Name() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const name = ref.current!;
    const canvas = name.closest(".hero")?.querySelector<HTMLCanvasElement>("[data-pieces]");
    if (!canvas?.getContext("2d")) return;
    let live = true;
    let stop = () => {};
    document.fonts.ready.then(() => {
      if (!live) return;
      // coming back to a page already scrolled down: no entrance
      stop = createPieces(canvas, name, { entrance: scrollY < innerHeight * 0.3 });
      name.dataset.cut = "";
    });
    return () => {
      live = false;
      stop();
      delete name.dataset.cut;
    };
  }, []);

  return (
    <>
      <span className="sr-only">{LINES.map((l) => l.text).join(" ")}</span>
      <span ref={ref} aria-hidden className="name-letters block w-fit cursor-default select-none">
        {LINES.map((l, i) => (
          <span key={l.text} className={i ? "-mt-[0.1em] block pb-[0.16em]" : "block"}>
            <span className="inline-block whitespace-pre" data-name-line style={{ fontSize: `${l.size}em` }}>
              {[...l.text].map((c, k) => (
                <span key={k}>{c}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
