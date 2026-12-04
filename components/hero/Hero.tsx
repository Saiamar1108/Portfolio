import { site, getLinks } from "@/lib/config";
import { Portrait } from "@/components/hero/Portrait";
import { Button } from "@/components/ui/Button";
import { ArrowRight, ArrowUpRight, LinkIcon } from "@/components/ui/icons";

export function Hero() {
  const socials = getLinks(["github", "linkedin", "leetcode", "codeforces", "codechef"]);
  const resume = site.links.resume;

  return (
    <section aria-labelledby="hero-title" className="shell relative pb-20 pt-28 md:pb-28 md:pt-36" data-hero-section>
      <div className="grid grid-cols-12 gap-x-6 gap-y-6 lg:items-end">
        <div className="relative z-10 col-span-12 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:pb-10">
          <p className="label flex items-center gap-3" data-hero>
            <span>Portfolio</span>
            <span className="h-px w-8 bg-line" aria-hidden />
            <span>{site.location}</span>
          </p>

          <h1 id="hero-title" className="display mt-8 text-[clamp(3.5rem,11vw,9.5rem)]">
            <span className="block overflow-hidden pb-[0.06em]" data-drift="-1">
              <span className="block" data-hero data-hero-line>Sai Amar</span>
            </span>{" "}
            <span className="block overflow-hidden pb-[0.06em]" data-drift="1">
              <span className="block italic text-accent" data-hero data-hero-line>Chaitanya</span>
            </span>
          </h1>

          <p className="mt-8 font-mono text-xs uppercase tracking-[0.14em] text-paper" data-hero>
            {site.role}
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted md:text-xl" data-hero>
            {site.intro} I&apos;m an Artificial Intelligence undergraduate who turns ideas into
            working software, from the database to the interface.
          </p>

          <div className="mt-10 flex flex-wrap gap-3" data-hero>
            <Button href="/#work" variant="solid">
              Explore my work <ArrowRight className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </Button>
            {resume && (
              <Button href={resume} external>
                Download resume <ArrowUpRight />
              </Button>
            )}
            {site.links.github && (
              <Button href={site.links.github} external>
                <LinkIcon k="github" /> GitHub
              </Button>
            )}
          </div>

          <div className="mt-12 flex flex-col gap-5 border-t border-line-soft pt-6 sm:flex-row sm:items-center sm:justify-between" data-hero>
            {site.status && (
              <p className="flex items-center gap-2.5 text-sm text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                <span>
                  <span className="sr-only">Currently: </span>
                  {site.status}
                </span>
              </p>
            )}
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 transition-colors hover:text-paper"
                  >
                    <LinkIcon k={s.key} />
                    <span>{s.label}</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Larger and bleeding toward the edge on desktop; no frame or card. */}
        <div
          className="col-span-12 mx-auto w-full max-w-md sm:max-w-lg lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:-mr-6 lg:-mt-20 lg:max-w-none xl:-mr-14"
          data-portrait-scroll
        >
          <div data-hero data-hero-portrait>
            <Portrait preload />
          </div>
        </div>
      </div>
    </section>
  );
}
