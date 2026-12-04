import { skills } from "@/lib/experience";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Skills() {
  return (
    <section aria-labelledby="skills-title" id="skills" className="shell py-24 md:py-36">
      <SectionHeader
        index="04"
        label="Toolkit"
        id="skills-title"
        title={
          <>
            What I work <span className="italic text-accent">with.</span>
          </>
        }
      />
      <div className="mt-16 grid grid-cols-1 border-l border-t border-line-soft sm:grid-cols-2 lg:grid-cols-3 md:mt-24">
        {skills.map((g, gi) => (
          <div key={g.group} className="border-b border-r border-line-soft p-6 md:p-8" data-skill-group>
            <div className="flex items-baseline justify-between">
              <h3 className="label text-paper">{g.group}</h3>
              <span className="font-mono text-[10px] text-faint">{String(gi + 1).padStart(2, "0")}</span>
            </div>
            <ul className="mt-8 space-y-1">
              {g.items.map((s) => (
                <li key={s} className="group/skill flex items-center py-1 text-xl text-muted transition-colors duration-300 hover:text-paper md:text-2xl" data-skill>
                  <span className="h-px w-0 bg-paper transition-all duration-300 group-hover/skill:mr-3 group-hover/skill:w-4" aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
