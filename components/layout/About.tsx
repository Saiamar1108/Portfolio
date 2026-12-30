import Link from "next/link";
import { education, skills } from "@/lib/experience";

export function About() {
  return (
    <section aria-labelledby="about-title" id="about" className="over bg-panel">
      <div className="shell grid gap-x-16 gap-y-12 py-20 md:py-28 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 id="about-title" className="display text-[2.75rem] md:text-6xl" data-rise>About me</h2>
          <div className="mt-7 max-w-[34rem] space-y-4 text-xl leading-normal">
            <p>
              Most of what I build starts with a concrete problem, like a shop that still bills on
              paper. I like owning the whole path, from data model to interface.
            </p>
            <p>
              I&apos;m studying for a {education.degree} at {education.school} in {education.location}.
            </p>
            <p className="text-lg text-muted">{education.affiliation}.</p>
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-semibold">What I use, and where I used it</h3>
          <dl className="mt-6">
            {skills.map((s) => (
              <div key={s.where} className="grid gap-x-8 gap-y-1 rule py-5 sm:grid-cols-[9rem_1fr]" data-rule>
                <dt className="text-lg font-semibold">
                  {s.href ? <Link href={s.href} className="link">{s.where}</Link> : s.where}
                </dt>
                <dd className="text-lg text-muted">{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
