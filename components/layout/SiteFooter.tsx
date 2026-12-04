import Link from "next/link";
import { site, getLinks } from "@/lib/config";
import { projects } from "@/lib/projects";

export function SiteFooter() {
  const links = getLinks();
  return (
    <footer className="overflow-hidden border-t border-line-soft">
      <div className="shell grid grid-cols-12 gap-x-6 gap-y-10 py-14">
        <div className="col-span-12 md:col-span-5">
          <p className="display text-4xl">{site.name}</p>
          <p className="mt-3 max-w-sm text-sm text-muted">
            {site.role} · {site.location}
          </p>
        </div>
        <nav aria-label="Projects" className="col-span-6 md:col-span-3">
          <p className="label mb-4">Projects</p>
          <ul className="space-y-2 text-sm">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="link-underline text-muted hover:text-paper">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Elsewhere" className="col-span-6 md:col-span-4">
          <p className="label mb-4">Elsewhere</p>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="link-underline text-muted hover:text-paper"
                >
                  {l.label}
                  {l.external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p
          className="display col-span-12 whitespace-nowrap text-[clamp(3rem,12.5vw,12rem)] leading-[0.85] text-paper"
          aria-hidden
          data-chars
        >
          Sai Amar <span className="italic text-accent">Chaitanya</span>
        </p>
        <div className="col-span-12 flex flex-col justify-between gap-2 border-t border-line-soft pt-6 sm:flex-row">
          <p className="label">© {site.name}</p>
          <p className="label">Built with Next.js and GSAP</p>
        </div>
      </div>
    </footer>
  );
}
