import type { ComponentType } from "react";
import { experience, type Experience as Job } from "@/lib/experience";
import { ClientSites, CountUp, FindTheBug, TestRun } from "./pictures";

/** The working picture beside each job. A job without one is text only. */
const pictures: Record<string, ComponentType> = {
  "Mage Data": TestRun,
  Belvo: FindTheBug,
};

function Row({ job, flipped }: { job: Job; flipped: boolean }) {
  const Picture = pictures[job.org];
  return (
    <li className="rule grid items-center gap-x-20 gap-y-9 py-14 md:py-20 lg:grid-cols-12" data-rule>
      <div className={`lg:col-span-5 ${flipped ? "lg:order-2" : ""}`} data-lift>
        {job.current && (
          <p className="mb-3 flex items-center gap-2 font-medium text-accent">
            <span className="size-2 rounded-full bg-accent" aria-hidden />
            {job.period}
          </p>
        )}
        <h3 className="display text-[2.75rem] md:text-6xl">{job.org}</h3>
        {job.orgNote && <p className="mt-1.5 text-muted">{job.orgNote}</p>}
        <p className="mt-3 text-xl font-medium leading-snug">{job.role}</p>
        {!job.current && job.period && <p className="text-muted">{job.period}</p>}
        <p className="mt-5 max-w-[32rem] text-lg leading-normal text-muted">{job.summary}</p>

        {job.current && (
          <dl className="mt-6 max-w-[32rem] space-y-4">
            {job.current.map((c) => (
              <div key={c.title}>
                <dt className="text-lg font-semibold">{c.title}</dt>
                <dd className="text-muted">{c.body}</dd>
              </div>
            ))}
          </dl>
        )}
        {job.figure && (
          <p className="mt-7">
            <span className="display block text-5xl tabular-nums md:text-6xl"><CountUp to={job.figure.value} /></span>
            <span className="mt-1.5 block text-muted">{job.figure.label}</span>
          </p>
        )}
        {job.tags && (
          <ul className="mt-7 flex flex-wrap gap-2 text-[0.9375rem]">
            {job.tags.map((t) => <li key={t} className="rounded-md border border-line px-2.5 py-1">{t}</li>)}
          </ul>
        )}
      </div>
      {(Picture || job.sites) && (
        <div className="min-w-0 lg:col-span-7" data-lift>
          {job.sites ? <ClientSites sites={job.sites} /> : Picture && <Picture />}
        </div>
      )}
    </li>
  );
}

export function Experience() {
  return (
    <section aria-labelledby="experience-title" id="experience" className="over bg-ground">
      <div className="shell pb-6 pt-20 md:pb-10 md:pt-28">
        <h2 id="experience-title" className="display text-[2.75rem] md:text-6xl" data-rise>Experience</h2>
        <p className="mt-4 max-w-[36rem] text-lg text-muted">What I did in each place, in a form you can try.</p>
        <ol className="mt-10 md:mt-12">
          {experience.map((e, i) => <Row key={e.org} job={e} flipped={i % 2 === 1} />)}
        </ol>
      </div>
    </section>
  );
}
