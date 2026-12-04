import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/projects";
import { site } from "@/lib/config";
import { ArchitectureDiagram } from "@/components/projects/ArchitectureDiagram";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { Motion } from "@/components/motion/Motion";

export function caseStudyMetadata(slug: string): Metadata {
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.name} — ${p.title}`,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: `${p.name} — ${p.title}`, description: p.summary, url: `${site.url}/projects/${p.slug}` },
  };
}

function Block({ index, label, children }: { index: string; label: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-12 gap-x-6 gap-y-6 border-t border-line pt-6" aria-label={label}>
      <h2 className="label col-span-12 md:col-span-3" data-reveal>
        <span className="text-accent">{index}</span>
        <span className="mx-2 text-faint">/</span>
        {label}
      </h2>
      <div className="col-span-12 md:col-span-9">{children}</div>
    </section>
  );
}

export function CaseStudy({ slug }: { slug: string }) {
  const p = getProject(slug);
  if (!p) notFound();

  const i = projects.findIndex((x) => x.slug === p.slug);
  // With a single project there is no "next" — link back to the work list instead.
  const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${p.name} — ${p.title}`,
    description: p.summary,
    author: { "@type": "Person", name: site.name, url: site.url },
    url: `${site.url}/projects/${p.slug}`,
    keywords: p.stack.join(", "),
  };

  return (
    <article className="shell pb-24 pt-28 md:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="label" data-hero>
        <Link href="/#work" className="link-underline hover:text-paper">Work</Link>
        <span className="mx-2 text-faint">/</span>
        <span className="text-paper" aria-current="page">{p.name}</span>
      </nav>

      <header className="mt-10 grid grid-cols-12 gap-x-6 gap-y-10 pb-16 md:pb-24">
        <div className="col-span-12 lg:col-span-8">
          <p className="label" data-hero>{p.index} · {p.kind}</p>
          <h1 className="display mt-6 text-[clamp(3rem,8vw,7rem)]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="block" data-hero data-hero-line>{p.name}</span>
            </span>
          </h1>
          <p className="mt-4 text-xl text-paper/90 md:text-2xl" data-hero>{p.title}</p>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted" data-hero>{p.summary}</p>
          <div className="mt-10 flex flex-wrap gap-3" data-hero>
            {p.links.live && (
              <Button href={p.links.live} external variant="solid">
                Live demo <ArrowUpRight />
              </Button>
            )}
            {p.links.repo && (
              <Button href={p.links.repo} external>
                Source code <ArrowUpRight />
              </Button>
            )}
          </div>
        </div>

        <dl className="col-span-12 grid grid-cols-2 content-start gap-x-6 gap-y-6 border-t border-line-soft pt-6 lg:col-span-4 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" data-hero>
          {p.highlight && (
            <div className="col-span-2 lg:col-span-1">
              <dt className="label">Recognition</dt>
              <dd className="mt-1.5 text-sm text-paper">{p.highlight}</dd>
            </div>
          )}
          <div className="col-span-2 lg:col-span-1">
            <dt className="label">Stack</dt>
            <dd className="mt-2">
              <ul className="flex flex-wrap gap-1.5">
                {p.stack.map((t) => (
                  <li key={t} className="border border-line px-2 py-1 font-mono text-[11px] text-muted">{t}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </header>

      {p.screenshot && (
        <figure className="mb-20 md:mb-28" data-mask>
          <div className="overflow-hidden border border-line bg-ink-2">
            <Image
              src={p.screenshot.src}
              alt={p.screenshot.alt}
              width={p.screenshot.width}
              height={p.screenshot.height}
              sizes="(min-width: 1408px) 1328px, 100vw"
              priority
              className="h-auto w-full"
            />
          </div>
          <figcaption className="label mt-3">{p.screenshot.caption}</figcaption>
        </figure>
      )}

      <div className="space-y-20 md:space-y-28">
        <Block index="01" label="Problem">
          <div className="max-w-3xl space-y-6">
            {p.problem.map((t, k) => (
              <p
                key={k}
                className={k === 0 ? "display text-3xl leading-[1.15] md:text-4xl" : "text-lg leading-relaxed text-muted"}
                {...(k === 0 ? { "data-words": true } : { "data-reveal": true })}
              >
                {t}
              </p>
            ))}
          </div>
        </Block>

        <Block index="02" label="What I built">
          <ol className="max-w-3xl space-y-0 border-t border-line-soft">
            {p.built.map((t, k) => (
              <li key={k} className="grid grid-cols-[2.5rem_1fr] border-b border-line-soft py-5 text-muted" data-reveal>
                <span className="font-mono text-xs text-faint">{String(k + 1).padStart(2, "0")}</span>
                <span className="leading-relaxed">{t}</span>
              </li>
            ))}
          </ol>
        </Block>

        <Block index="03" label="Architecture">
          <ArchitectureDiagram project={p} />
        </Block>

        <Block index="04" label="Engineering decisions">
          <div className="grid gap-px border border-line-soft bg-line-soft sm:grid-cols-2">
            {p.decisions.map((d) => (
              <div key={d.title} className="bg-ink p-6 md:p-8" data-reveal>
                <h3 className="text-lg text-paper">{d.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{d.body}</p>
              </div>
            ))}
          </div>
        </Block>

        <Block index="05" label="Features & limits">
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
            <div data-reveal>
              <h3 className="label text-paper">Implemented</h3>
              <ul className="mt-5 space-y-3 text-muted">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal>
              <h3 className="label text-paper">Current limitations</h3>
              <ul className="mt-5 space-y-3 text-muted">
                {p.limitations.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span className="mt-[0.7em] h-px w-3 shrink-0 bg-faint" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Block>
      </div>

      {next ? (
        <nav aria-label="Next project" className="mt-28 border-t border-line pt-6 md:mt-36">
          <p className="label">Next project</p>
          <Link href={`/projects/${next.slug}`} className="group mt-6 flex items-end justify-between gap-6">
            <span>
              <span className="display block text-5xl md:text-8xl">{next.name}</span>
              <span className="mt-3 block text-muted">{next.title}</span>
            </span>
            <ArrowRight width={40} height={40} className="mb-3 shrink-0 text-muted transition-transform duration-500 group-hover:translate-x-2 group-hover:text-paper" />
          </Link>
        </nav>
      ) : (
        <nav aria-label="More" className="mt-28 border-t border-line pt-6 md:mt-36">
          <p className="label">Keep exploring</p>
          <Link href="/#experience" className="group mt-6 flex items-end justify-between gap-6">
            <span>
              <span className="display block text-5xl md:text-8xl">Experience</span>
              <span className="mt-3 block text-muted">Where I&apos;ve worked and what I did there</span>
            </span>
            <ArrowRight width={40} height={40} className="mb-3 shrink-0 text-muted transition-transform duration-500 group-hover:translate-x-2 group-hover:text-paper" />
          </Link>
        </nav>
      )}
      <Motion />
    </article>
  );
}
