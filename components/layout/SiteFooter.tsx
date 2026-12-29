import Link from "next/link";
import { site } from "@/lib/config";
import { projects } from "@/lib/projects";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-line">
      <div className="shell flex flex-col justify-between gap-3 py-8 sm:flex-row">
        <p>
          {site.name}, {site.location}
        </p>
        <nav aria-label="Projects">
          <ul className="flex gap-6">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="link">{p.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
