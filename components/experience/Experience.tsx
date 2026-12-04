import { experience } from "@/lib/experience";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Experience() {
  return (
    <section aria-labelledby="experience-title" id="experience" className="shell py-24 md:py-36">
      <SectionHeader
        index="03"
        label="Experience"
        id="experience-title"
        title={
          <>
            Where I&apos;ve <span className="italic text-accent">worked.</span>
          </>
        }
      />

      <div className="relative mt-16 grid grid-cols-12 gap-x-6 md:mt-24">
        <ol className="relative col-span-12 md:col-span-9 md:col-start-4" data-timeline>
          {/* timeline rail: static line + a drawn line on top */}
          <span className="absolute bottom-2 left-[3px] top-2 w-px bg-line-soft" aria-hidden />
          <span
            className="absolute bottom-2 left-[3px] top-2 w-px origin-top bg-accent"
            aria-hidden
            data-timeline-line
          />
          {experience.map((e) => (
            <li key={e.org} className="relative pb-16 pl-10 last:pb-0 md:pl-14" data-timeline-item>
              <span
                className={`absolute left-0 top-2 h-[7px] w-[7px] border ${
                  e.current ? "border-accent bg-accent" : "border-muted bg-ink"
                }`}
                aria-hidden
              />
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-2xl text-paper md:text-3xl">
                  {e.org}
                  {e.orgNote && <span className="ml-3 align-middle font-mono text-[11px] text-faint">{e.orgNote}</span>}
                </h3>
                {e.period && <p className="label shrink-0">{e.period}</p>}
              </div>
              <p className="mt-2 text-sm text-paper/80">{e.role}</p>
              <p className="mt-5 max-w-2xl leading-relaxed text-muted">{e.summary}</p>
              <ul className="mt-4 max-w-2xl space-y-2 text-muted">
                {e.points.map((pt) => (
                  <li key={pt} className="flex gap-3">
                    <span className="mt-[0.7em] h-px w-3 shrink-0 bg-faint" aria-hidden />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Areas">
                {e.tags.map((t) => (
                  <li key={t} className="border border-line-soft px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-faint">
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
