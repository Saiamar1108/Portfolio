import Image from "next/image";
import { ViewTransition } from "react";
import type { Project } from "@/lib/projects";

/**
 * The product's main screen on a dark stage, with two more behind it.
 * Scrolling stands them up and fans them out (Motion.tsx); without motion
 * they are already standing. The two behind are shown again, readable, in
 * the tour, so they are decoration here.
 */
export function Stage({ project: p }: { project: Project }) {
  if (!p.screenshot) return null;
  return (
    <figure className={`mt-14 overflow-clip md:mt-20 ${p.darkScreens ? "light-stage" : "dark-room"}`} data-stage>
      <div className="shell py-10 md:py-20">
        <div className="relative [perspective:1600px]">
          {p.behind?.map((s, i) => (
            <div
              key={s.src}
              className={`absolute isolate top-[12%] hidden w-[46%] lg:block ${i ? "right-0" : "left-0"}`}
              data-stage-side
              aria-hidden
            >
              <div className="absolute inset-0 z-10 rounded-lg bg-ground/35" />
              <Image src={s.src} alt="" width={s.width} height={s.height} sizes="46vw" className="h-auto w-full rounded-lg ring-1 ring-white/20" />
            </div>
          ))}
          <div className="relative mx-auto lg:w-[64%]" data-stage-main>
            <ViewTransition name={`shot-${p.slug}`} share="morph" default="none">
              <Image
                src={p.screenshot.src}
                alt={p.screenshot.alt}
                width={p.screenshot.width}
                height={p.screenshot.height}
                sizes="(min-width: 1408px) 850px, (min-width: 1024px) 62vw, 100vw"
                preload
                className="h-auto w-full rounded-lg ring-1 ring-white/15"
              />
            </ViewTransition>
          </div>
        </div>
        <figcaption className="mt-6 text-center text-[0.9375rem] text-muted md:mt-10">
          {p.caption ?? "The real product, filled with demo data"}
        </figcaption>
      </div>
    </figure>
  );
}
