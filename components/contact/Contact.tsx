import { getLinks, site } from "@/lib/config";
import { ArrowUpRight, LinkIcon } from "@/components/ui/icons";

export function Contact() {
  const links = getLinks();
  return (
    <section aria-labelledby="contact-title" id="contact" className="shell pb-24 pt-24 md:pb-32 md:pt-36">
      <div className="border-t border-line pt-6">
        <p className="label" data-reveal>
          <span className="text-accent">05</span>
          <span className="mx-2 text-faint">/</span>Contact
        </p>

        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-16 lg:items-end">
          <h2
            id="contact-title"
            className="display col-span-12 text-[clamp(3rem,9vw,8.5rem)] lg:col-span-11"
            data-contact-title
          >
            <span className="block">Have an interesting idea?</span>
            <span className="block italic text-accent">Let&apos;s build something.</span>
          </h2>
        </div>

        <ul className="mt-20 border-t border-line">
          {links.map((l) => (
            <li key={l.key} className="border-b border-line" data-contact-link>
              <a
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group grid grid-cols-12 items-center gap-x-6 py-6 transition-colors md:py-8"
              >
                <span className="col-span-1 hidden text-muted md:block">
                  <LinkIcon k={l.key} width={18} height={18} />
                </span>
                <span className="col-span-8 text-3xl transition-[transform,color] group-hover:text-accent duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-2 md:col-span-5 md:text-5xl">
                  <span className="display">{l.label}</span>
                </span>
                <span className="col-span-5 hidden truncate font-mono text-xs text-muted md:block">{l.detail}</span>
                <span className="col-span-4 flex justify-end text-muted transition-colors group-hover:text-accent md:col-span-1">
                  <ArrowUpRight width={20} height={20} />
                </span>
                {l.external && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            </li>
          ))}
        </ul>
        <p className="label mt-8">Based in {site.location}</p>
      </div>
    </section>
  );
}
