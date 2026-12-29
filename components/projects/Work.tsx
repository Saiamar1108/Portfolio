import Image from "next/image";
import Link from "next/link";
import { Fragment, ViewTransition } from "react";
import { projects, type Project } from "@/lib/projects";
import { Building } from "@/components/building/Building";
import { VoiceBill } from "@/components/voice/VoiceBill";
import { Passages } from "@/components/passages/Passages";
import { EvidenceScene, TicketScene } from "./scenes";

/** ShopPilot has no Picture: its voice billing plays right below, so its steps stand beside its name. */
const scenes: Record<string, { Picture?: () => React.ReactNode; sheet: string }> = {
  shoppilot: { sheet: "bg-panel" },
  connect: { Picture: TicketScene, sheet: "bg-ground" },
  kestrel: { Picture: EvidenceScene, sheet: "bg-panel" },
};

/** A real screen that grows into the case study when it is pressed. */
function Shot({ p }: { p: Project }) {
  if (!p.screenshot) return null;
  return (
    <Link href={`/projects/${p.slug}`} className="block w-40 shrink-0" tabIndex={-1} aria-hidden>
      <ViewTransition name={`shot-${p.slug}`} share="morph" default="none">
        <Image
          src={p.screenshot.src}
          alt=""
          width={p.screenshot.width}
          height={p.screenshot.height}
          sizes="160px"
          className="h-auto w-full rounded-md border border-line"
        />
      </ViewTransition>
    </Link>
  );
}

/**
 * Each project is a short story played by scrolling. On large screens the
 * stage holds still while its four steps play; on phones the picture
 * plays as it passes. Without motion it is the finished picture.
 */
function Scene({ p }: { p: Project }) {
  const { Picture, sheet } = scenes[p.slug];
  const steps = (
    <ol className={`max-w-[30rem] ${Picture ? "mt-7 space-y-3" : "space-y-5"}`}>
      {p.steps.map((s) => (
        <li key={s.title} className="scene-step" data-scene-step>
          <p className="text-lg font-semibold leading-snug">{s.title}</p>
          <p className="leading-snug">{s.body}</p>
        </li>
      ))}
    </ol>
  );
  return (
    <article className={`scene ${Picture ? "" : "scene-still"} ${sheet}`} aria-labelledby={`${p.slug}-title`} data-scene={Picture && ""}>
      <div className="scene-stage" data-scene-stage>
        <div className="shell grid gap-x-16 gap-y-12 lg:grid-cols-[5fr_7fr] lg:items-center">
          <div>
            <h3 id={`${p.slug}-title`} className="display text-5xl xl:text-6xl">{p.name}</h3>
            <p className="mt-4 max-w-[30rem] text-xl leading-snug">{p.short}</p>
            {p.highlight && <p className="mt-2 font-semibold">{p.highlight}</p>}

            {Picture && steps}

            <div className="mt-7 flex items-center gap-5">
              {Picture && <Shot p={p} />}
              <p className="flex flex-wrap gap-x-5 gap-y-1 font-medium">
                <Link href={`/projects/${p.slug}`} className="link">How I built it</Link>
                {p.links.live && (
                  <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="link">
                    Open {p.name}<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {p.links.repo && (
                  <a href={p.links.repo} target="_blank" rel="noopener noreferrer" className="link">
                    Code<span className="sr-only"> for {p.name} (opens in a new tab)</span>
                  </a>
                )}
              </p>
            </div>
          </div>

          {Picture ? <div data-scene-picture><Picture /></div> : <div data-lift>{steps}</div>}
        </div>
      </div>
    </article>
  );
}

/**
 * "Projects" fills the screen: it zooms in with the scroll until its letters,
 * which have the colour of ShopPilot's background, have become that
 * background (openProjects in Motion.tsx). Without motion it is a title.
 */
function ProjectsTitle() {
  return (
    <div className="projects-title over dark-room" data-projects>
      <div className="projects-stage" data-projects-stage>
        <h2 id="work-title" className="projects-word display" data-projects-word>
          Pro<span data-projects-eye>j</span>ects
        </h2>
        <p className="shell text-center text-xl text-muted md:text-2xl" data-projects-note>
          Three I built: {projects.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " and $1")}.
        </p>
      </div>
      {/* where the screen has turned light; the header changes with it */}
      <span className="projects-light" data-light aria-hidden />
    </div>
  );
}

export function Work() {
  return (
    <section aria-labelledby="work-title" id="work" className="scroll-mt-0">
      <ProjectsTitle />
      {projects.map((p) => (
        <Fragment key={p.slug}>
          <Scene p={p} />
          {p.slug === "shoppilot" && (
            <div className="over dark-room">
              <div className="shell py-16 md:py-24"><VoiceBill /></div>
            </div>
          )}
          {p.slug === "connect" && (
            <div className="over bg-ground">
              <div className="shell pb-16 md:pb-24"><Building /></div>
            </div>
          )}
          {p.slug === "kestrel" && (
            <div className="over dark-room">
              <div className="shell py-16 md:py-24"><Passages /></div>
            </div>
          )}
        </Fragment>
      ))}
    </section>
  );
}
