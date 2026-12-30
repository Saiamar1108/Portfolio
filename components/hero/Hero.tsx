import { getLinks, site } from "@/lib/config";
import { Ask } from "@/components/hero/Ask";
import { Name } from "@/components/hero/Name";
import { Portrait } from "@/components/hero/Portrait";
import { LinkIcon } from "@/components/ui/icons";
import { getCodeChef, getCodeforces } from "@/lib/ratings";

function Facts({ className }: { className: string }) {
  return (
    <dl className={`gap-x-8 gap-y-4 rule sm:grid-cols-3 ${className}`} data-rule>
      {site.facts.map((f) => (
        <div key={f.label} data-hero>
          <dt className="text-[0.9375rem] text-muted">{f.label}</dt>
          <dd className="mt-0.5 font-medium leading-snug">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export async function Hero() {
  const all = await Promise.all([getCodeChef(), getCodeforces()]);
  const [codechef, codeforces] = all.map((r) => r.contests.at(-1)?.rating ?? 0);
  const best = all.every((r) => r.contests.every((c) => c.rating <= r.contests.at(-1)!.rating));
  const ratings = { codechef, codeforces, best };
  return (
    <section aria-labelledby="hero-title" className="hero relative lg:flex lg:min-h-svh">
      {/* the pieces of the name fly here, behind the text and the photo (pieces.ts) */}
      <canvas className="pointer-events-none absolute inset-0 size-full" data-pieces aria-hidden />
      <div className="shell relative z-10 pb-4 pt-28 sm:flex sm:min-h-[40rem] sm:pb-10 sm:pt-20 lg:min-h-0 lg:pt-24">
        <div className="sm:flex sm:w-[46%] sm:flex-col lg:w-[48%] xl:w-[53%]">
          <div className="sm:my-auto">
            <h1 id="hero-title" className="hero-name display">
              <Name />
            </h1>
            <Ask ratings={ratings} />
            <div className="mt-3 flex flex-wrap items-center gap-x-5 text-muted" data-hero>
              <p className="text-[0.9375rem]">Prepared answers, not a live AI.</p>
              <span className="-ml-3 flex sm:ml-0">
                {getLinks(["github", "linkedin"]).map((l) => (
                  <a
                    key={l.key}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${l.label} (opens in a new tab)`}
                    className="grid size-11 place-items-center transition-colors duration-200 hover:text-fg"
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
            <div className="absolute inset-0" data-drift><Portrait /></div>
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
