import Image from "next/image";
import { site } from "@/lib/config";
import { education } from "@/lib/experience";

const facts = [
  { k: "Based in", v: site.location },
  { k: "Studying", v: "B.Tech, Artificial Intelligence" },
  { k: "Currently", v: "Mage Data" },
  { k: "Focus", v: "Full-stack products, applied AI, QA automation" },
];

/** The one light section: breaks up the dark page and frames the portrait. */
export function About() {
  return (
    <section aria-labelledby="about-title" id="about" className="bg-paper text-ink">
      <div className="shell py-24 md:py-36">
        <div className="relative grid grid-cols-12 gap-x-6 gap-y-12 pt-6">
          <span className="absolute inset-x-0 top-0 h-px origin-left bg-ink/20" aria-hidden data-rule />
          <p className="label col-span-12 text-ink/60 md:col-span-3" data-reveal>
            <span className="text-accent-deep">01</span>
            <span className="mx-2 text-ink/30">/</span>About
          </p>

          <div className="col-span-12 md:col-span-9">
            <h2 id="about-title" className="sr-only">About</h2>
            <p className="display text-[clamp(2rem,4.6vw,4.25rem)] leading-[1.05]" data-words>
              I&apos;m Sai Amar Chaitanya, an Artificial Intelligence undergraduate and software
              developer from Hyderabad. I build full-stack applications, explore AI-powered
              solutions, and{" "}
              <span className="italic text-accent-deep">enjoy the engineering problems in between.</span>
            </p>

            <div className="mt-16 grid grid-cols-9 gap-x-6 gap-y-12">
              <div className="col-span-9 sm:col-span-4 lg:col-span-3">
                <div className="relative aspect-[4/5] overflow-hidden" data-mask>
                  <Image
                    src="/images/portrait-cutout.png"
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 100vw"
                    className="scale-110 object-cover object-[50%_25%]"
                    data-parallax
                  />
                </div>
              </div>

              <div className="col-span-9 flex flex-col justify-between gap-10 sm:col-span-5 lg:col-span-6">
                <div className="max-w-xl space-y-5 text-lg leading-relaxed text-ink/70" data-reveal>
                  <p>
                    My focus is on turning ideas into useful products through thoughtful design,
                    reliable engineering and continuous experimentation.
                  </p>
                  <p>
                    Most of what I build starts with a concrete problem, like a shop that still bills
                    on paper. I like owning the whole path, from data model to interface.
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-ink/15 pt-6" data-stagger>
                  {facts.map((f) => (
                    <div key={f.k}>
                      <dt className="label text-ink/55">{f.k}</dt>
                      <dd className="mt-1.5 text-sm text-ink">{f.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Education — kept intentionally minimal */}
        <div className="relative mt-24 grid grid-cols-12 gap-x-6 gap-y-4 pt-6" id="education" data-reveal>
          <span className="absolute inset-x-0 top-0 h-px origin-left bg-ink/15" aria-hidden data-rule />
          <p className="label col-span-12 text-ink/60 md:col-span-3">Education</p>
          <div className="col-span-12 md:col-span-6">
            <p className="text-xl text-ink">{education.degree}</p>
            <p className="mt-1 text-ink/65">
              {education.school} · {education.affiliation}
            </p>
          </div>
          <p className="label col-span-12 text-ink/60 md:col-span-3 md:text-right">{education.location}</p>
        </div>
      </div>
    </section>
  );
}
