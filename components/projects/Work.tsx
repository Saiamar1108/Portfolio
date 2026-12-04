import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/projects";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectSchematic } from "./ArchitectureDiagram";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";

export function Work() {
  return (
    <section aria-labelledby="work-title" id="work" className="shell py-24 md:py-36">
      <SectionHeader
        index="02"
        label="Selected work"
        id="work-title"
        title={
          <>
            Things I&apos;ve built, <span className="italic text-accent">and how.</span>
          </>
        }
      />

      <ol className="mt-16 md:mt-24">
        {projects.map((p) => (
          <li key={p.slug} className="group border-t border-line py-12 md:py-16" data-project>
            <article className="grid grid-cols-12 gap-x-6 gap-y-10">
              <div className="col-span-12 flex flex-col lg:col-span-5">
                <div className="flex items-baseline gap-4" data-reveal>
                  <span className="font-mono text-xs text-accent">{p.index}</span>
                  <span className="label">{p.kind}</span>
                </div>
                <h3 className="mt-5 text-4xl md:text-5xl" data-reveal>
                  <Link href={`/projects/${p.slug}`} className="display">
                    {p.name}
                  </Link>
                </h3>
                <p className="mt-3 text-paper/90" data-reveal>{p.title}</p>
                {p.highlight && (
                  <p className="mt-5 inline-flex w-fit items-center gap-2 border border-line px-3 py-1.5 font-mono text-[11px] text-paper" data-reveal>
                    <span className="h-1 w-1 bg-accent" aria-hidden /> {p.highlight}
                  </p>
                )}
                <p className="mt-6 max-w-lg leading-relaxed text-muted" data-reveal>{p.summary}</p>

                <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-[11px] text-faint" aria-label="Technologies" data-reveal>
                  {p.stack.slice(0, 7).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                  {p.stack.length > 7 && <li>+{p.stack.length - 7}</li>}
                </ul>

                <div className="relative z-10 mt-auto flex flex-wrap gap-x-6 gap-y-3 pt-8 text-sm" data-reveal>
                  <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-2 text-paper">
                    <span className="link-underline">Read case study</span>
                    <ArrowRight className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                  {p.links.live && (
                    <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted hover:text-paper">
                      <span className="link-underline">Live demo</span> <ArrowUpRight />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                  {p.links.repo && (
                    <a href={p.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-muted hover:text-paper">
                      <span className="link-underline">Source</span> <ArrowUpRight />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>

              <Link
                href={`/projects/${p.slug}`}
                tabIndex={-1}
                aria-hidden
                className="col-span-12 block lg:col-span-7"
              >
                <div data-mask>
                  {p.screenshot ? (
                    <div className="overflow-hidden border border-line bg-ink-2">
                      <Image
                        src={p.screenshot.src}
                        alt=""
                        width={p.screenshot.width}
                        height={p.screenshot.height}
                        sizes="(min-width: 1024px) 55vw, 100vw"
                        className="h-auto w-full scale-[1.08]"
                        data-parallax
                      />
                    </div>
                  ) : (
                    <ProjectSchematic project={p} />
                  )}
                </div>
              </Link>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
