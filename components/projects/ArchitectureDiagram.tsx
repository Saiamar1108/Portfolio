import type { Project } from "@/lib/projects";

/**
 * Architecture diagram rendered from project data. Stages read top to
 * bottom with connectors; nodes within a stage sit side by side on wide
 * screens and stack on narrow ones. Plain HTML, so it stays crisp,
 * selectable and readable by screen readers.
 */
export function ArchitectureDiagram({ project }: { project: Project }) {
  const { stages, caption, note } = project.architecture;
  return (
    <figure className="border border-line bg-ink-2">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 md:px-6">
        <p className="label">Architecture · {project.name}</p>
        <p className="label hidden sm:block">{stages.length} stages</p>
      </div>
      <ol className="p-4 md:p-8" aria-label={caption}>
        {stages.map((stage, i) => (
          <li key={stage.label} className="relative" data-reveal>
            <div className="grid grid-cols-12 gap-3 md:gap-6">
              <div className="col-span-12 flex items-center gap-3 md:col-span-2 md:block md:pt-4">
                <span className="font-mono text-[10px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                <p className="label text-paper md:mt-1">{stage.label}</p>
              </div>
              <ul
                className="col-span-12 grid gap-2 md:col-span-10 md:gap-3"
                style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 12rem), 1fr))` }}
              >
                {stage.nodes.map((n) => (
                  <li key={n.title} className="border border-line bg-ink px-4 py-3.5 transition-colors duration-300 hover:border-muted">
                    <p className="text-sm text-paper">{n.title}</p>
                    {n.detail && <p className="mt-1 font-mono text-[11px] leading-relaxed text-muted">{n.detail}</p>}
                  </li>
                ))}
              </ul>
            </div>
            {i < stages.length - 1 && (
              <div className="grid grid-cols-12 gap-3 md:gap-6" aria-hidden>
                <div className="col-span-12 md:col-span-10 md:col-start-3">
                  <div className="ml-4 flex h-8 flex-col items-start md:h-10">
                    <span className="w-px flex-1 bg-line" />
                    <svg width="7" height="5" viewBox="0 0 7 5" className="-ml-[3px] text-muted">
                      <path d="M0 0 3.5 5 7 0" fill="currentColor" />
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="flex flex-col gap-1 border-t border-line px-4 py-3 md:flex-row md:justify-between md:px-6">
        <span className="label">{caption}</span>
        {note && <span className="label text-faint">{note}</span>}
      </figcaption>
    </figure>
  );
}

/**
 * Compact schematic used on the home page in place of screenshots:
 * each stage becomes a column of blocks, giving every project its own
 * recognisable shape.
 */
export function ProjectSchematic({ project }: { project: Project }) {
  const { stages } = project.architecture;
  return (
    <div
      aria-hidden
      className="relative flex aspect-[16/10] w-full flex-col overflow-hidden border border-line bg-ink-2"
      style={{
        backgroundImage: "radial-gradient(circle, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <div className="flex items-center justify-between border-b border-line-soft px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">{project.slug}.system</span>
        <span className="font-mono text-[10px] text-faint">{project.index}</span>
      </div>
      <div className="flex flex-1 items-stretch gap-2 p-4 sm:gap-3 sm:p-6" data-schematic>
        {stages.map((stage, i) => (
          <div key={stage.label} className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <div className="flex h-full min-w-0 flex-1 flex-col justify-center gap-1.5">
              <span className="mb-1 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted">{stage.label}</span>
              {stage.nodes.map((n) => (
                <span
                  key={n.title}
                  className="block truncate border border-line bg-ink px-2 py-1.5 font-mono text-[9px] text-muted transition-colors duration-500 group-hover:border-faint group-hover:text-paper sm:text-[10px]"
                >
                  {n.title}
                </span>
              ))}
            </div>
            {i < stages.length - 1 && <span className="h-px w-2 shrink-0 bg-line sm:w-3" />}
          </div>
        ))}
      </div>
    </div>
  );
}
