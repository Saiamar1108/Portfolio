import type { Project } from "@/lib/projects";

/**
 * Architecture diagram rendered from project data. Stages read top to
 * bottom, joined by lines that draw with the scroll (Motion.tsx); nodes within a stage sit side by side on wide
 * screens and stack on narrow ones. Plain HTML, so it stays crisp,
 * selectable and readable by screen readers.
 */
export function ArchitectureDiagram({ project }: { project: Project }) {
  const { stages, caption, note } = project.architecture;
  return (
    <figure data-draw>
      <ol aria-label={caption}>
        {stages.map((stage, i) => (
          <li key={stage.label} data-draw-stage>
            <div className="grid gap-x-8 gap-y-2 md:grid-cols-[7rem_1fr]" data-draw-nodes>
              <p className="text-lg font-semibold md:pt-3">{stage.label}</p>
              <ul className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))" }}>
                {stage.nodes.map((n) => (
                  <li key={n.title} className="rounded-lg bg-panel px-4 py-3">
                    <p className="font-semibold">{n.title}</p>
                    {n.detail && <p className="text-muted">{n.detail}</p>}
                  </li>
                ))}
              </ul>
            </div>
            {i < stages.length - 1 && (
              <span className="ml-6 block h-8 w-0.5 bg-accent md:ml-[10.5rem]" aria-hidden data-draw-line />
            )}
          </li>
        ))}
      </ol>
      <figcaption className="label mt-5">
        {caption}
        {note && `. ${note}`}
      </figcaption>
    </figure>
  );
}
