import { getLinks, site } from "@/lib/config";
import { Name } from "@/components/hero/Name";
import { Portrait } from "@/components/hero/Portrait";
import { Button } from "@/components/ui/Button";
import { LinkIcon } from "@/components/ui/icons";

function Facts({ className }: { className: string }) {
  return (
    <dl className={`gap-x-8 gap-y-4 border-t border-line sm:grid-cols-3 ${className}`} data-hero>
      {site.facts.map((f) => (
        <div key={f.label}>
          <dt className="text-[0.9375rem] text-muted">{f.label}</dt>
          <dd className="mt-0.5 font-medium leading-snug">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Hero() {
  const { email, resume } = site.links;
  return (
    <section aria-labelledby="hero-title" className="hero relative lg:flex lg:min-h-svh">
      <div className="shell relative z-10 pb-4 pt-28 sm:flex sm:min-h-[40rem] sm:pb-10 sm:pt-20 lg:min-h-0 lg:pt-24">
        <div className="sm:flex sm:w-[46%] sm:flex-col lg:w-[48%] xl:w-[53%]">
          <div className="sm:my-auto">
            <h1 id="hero-title" className="hero-name display">
              <Name />
            </h1>
            <p className="mt-3 max-w-[30rem] text-balance text-xl leading-normal lg:max-w-none lg:text-2xl" data-hero>
              {site.tagline}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-2 sm:gap-3" data-hero>
              <Button href="/#work" variant="solid">See my work</Button>
              {resume && <Button href={resume} external>Resume (PDF)</Button>}
              {email && <Button href={`mailto:${email}`}>Email me</Button>}
              <span className="flex sm:max-lg:-ml-3 sm:max-lg:w-full">
                {getLinks(["github", "linkedin"]).map((l) => (
                  <a
                    key={l.key}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${l.label} (opens in a new tab)`}
                    className="grid size-11 place-items-center text-muted transition-colors duration-200 hover:text-fg"
                  >
                    <LinkIcon k={l.key} width={22} height={22} />
                  </a>
                ))}
              </span>
            </div>
          </div>

          <Facts className="hidden pt-6 lg:mt-8 lg:grid" />
        </div>
      </div>

      <div className="relative aspect-[4/5] w-full sm:absolute sm:right-0 sm:top-0 sm:aspect-[3/4] sm:h-[40rem] sm:w-auto sm:max-w-[56%] lg:h-full">
        <div className="portrait-fade absolute inset-0 overflow-hidden">
          <div className="absolute inset-0" data-hero data-hero-portrait>
            <Portrait />
          </div>
        </div>
      </div>

      {/* below the photo until there is room beside it */}
      <div className="shell relative pb-10 lg:hidden">
        <Facts className="grid pt-6" />
      </div>
    </section>
  );
}
