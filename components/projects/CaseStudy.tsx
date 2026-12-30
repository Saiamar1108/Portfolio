import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/projects";
import { site } from "@/lib/config";
import { Stage } from "@/components/projects/Stage";
import { Tour } from "@/components/projects/Tour";
import { Shop } from "@/components/shop/Shop";
import { ArchitectureDiagram } from "@/components/projects/ArchitectureDiagram";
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

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-6 lg:grid-cols-[4fr_8fr]">
      <h2 className="display text-3xl md:text-4xl lg:sticky lg:top-28 lg:self-start" data-rise>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-lg text-muted marker:text-fg">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export function CaseStudy({ slug }: { slug: string }) {
  const p = getProject(slug);
  if (!p) notFound();

  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length];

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
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <div className="shell pt-28 md:pt-36">
      <header className="grid gap-x-16 gap-y-8 lg:grid-cols-[7fr_5fr] lg:items-end">
        <div>
          <h1 className="display text-[clamp(3rem,6.6vw,6.5rem)]">{p.name}</h1>
          <p className="mt-3 text-2xl font-medium leading-snug">{p.title}</p>
          {p.highlight && <p className="mt-1 text-lg">{p.highlight}</p>}
        </div>
        <div>
          <p className="max-w-[40rem] text-lg leading-normal">{p.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {p.links.live && <Button href={p.links.live} external variant="solid">Open {p.name}</Button>}
            {p.links.repo && <Button href={p.links.repo} external>See the code</Button>}
          </div>
        </div>
      </header>

      </div>

      <Stage project={p} />
      {p.slug === "shoppilot" && (
        <section className="dark-room" aria-label="ShopPilot in a small shop"><Shop /></section>
      )}
      <Tour project={p} />

      <div className="shell pb-20 md:pb-28">
      <div className="mt-20 space-y-20 md:mt-28 md:space-y-28">
        <Block title="The problem">
          <div className="max-w-[44rem] space-y-4">
            {p.problem.map((t, k) => (
              <p key={t} className={k === 0 ? "text-2xl leading-snug" : "text-lg leading-normal text-muted"}>{t}</p>
            ))}
          </div>
        </Block>

        <Block title="What I built">
          <div className="max-w-[44rem] space-y-4 text-lg leading-normal">
            {p.built.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p className="text-muted">Made with {p.stack.join(", ")}.</p>
          </div>
        </Block>

        <Block title="How it fits together">
          <ArchitectureDiagram project={p} />
        </Block>

        <Block title="Decisions I made">
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {p.decisions.map((d) => (
              <div key={d.title} data-lift>
                <dt className="text-xl font-semibold leading-snug">{d.title}</dt>
                <dd className="mt-2 text-lg leading-normal text-muted">{d.body}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title="What works, and what's missing">
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            <List title="Works today" items={p.features} />
            <List title="Not there yet" items={p.limitations} />
          </div>
        </Block>
      </div>

      <nav aria-label="Next project" className="mt-24 border-t border-line pt-8 md:mt-32">
        <p className="label">Next project</p>
        <Link href={`/projects/${next.slug}`} className="display mt-2 inline-block text-4xl underline-offset-[0.12em] hover:underline md:text-5xl">
          {next.name}
        </Link>
      </nav>
      </div>
      <Motion />
    </article>
  );
}
