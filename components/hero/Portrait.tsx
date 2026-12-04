import Image from "next/image";
import { site } from "@/lib/config";

const FADE =
  "linear-gradient(to bottom, #000 0%, #000 55%, transparent 97%), linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%)";

const MASK: React.CSSProperties = {
  maskImage: FADE,
  WebkitMaskImage: FADE,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

/**
 * Rendered width of the portrait column, so the browser picks the right
 * srcset candidate (see the grid in Hero.tsx and `.shell` in globals.css):
 * half the 12-column grid on desktop, capped by the 88rem shell; a fixed
 * max-width below that.
 */
const SIZES =
  "(min-width: 1536px) 652px, (min-width: 1024px) calc(50vw - 52px), (min-width: 640px) 512px, min(448px, calc(100vw - 40px))";

/**
 * Hero portrait: the full-colour cut-out, faded into the page on the
 * lower body and outer edges. No frame, no interaction.
 *
 * The source photo is 1086 x 1448, so that is the most detail there is:
 * next/image never enlarges past it. It is served as AVIF/WebP at quality
 * 90 (the default 75 visibly smears skin and hair on an already
 * compressed photo).
 */
export function Portrait({ preload = false }: { preload?: boolean }) {
  return (
    <figure className="relative isolate w-full">
      {/* faint light behind the head so dark hair separates from the page */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-[20%] -top-[8%] bottom-[15%] -z-10"
        style={{
          background:
            "radial-gradient(closest-side at 50% 36%, rgb(242 241 237 / 0.10), rgb(242 241 237 / 0.035) 55%, transparent 100%)",
        }}
      />
      <div className="relative aspect-[1086/1448] w-full" style={MASK}>
        <Image
          src="/images/portrait-cutout.png"
          alt={`Portrait of ${site.name}, wearing glasses and a black blazer over a black shirt.`}
          fill
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          fetchPriority={preload ? "high" : "auto"}
          quality={90}
          sizes={SIZES}
          className="object-contain object-bottom"
          draggable={false}
        />
      </div>

      <figcaption className="relative z-10 -mt-6 flex items-center justify-between gap-4">
        <span className="label flex items-center gap-3">
          <span className="h-px w-6 bg-accent" aria-hidden />
          {site.name}
        </span>
        <span className="label">B.Tech, Artificial Intelligence</span>
      </figcaption>
    </figure>
  );
}
