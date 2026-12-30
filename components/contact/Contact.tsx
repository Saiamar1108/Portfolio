import { getLinks, site } from "@/lib/config";
import { Button } from "@/components/ui/Button";
import { LinkIcon } from "@/components/ui/icons";
import { Copy } from "./Copy";
import { Letter } from "./Letter";

export function Contact() {
  const { email, resume } = site.links;
  const people = getLinks(["linkedin", "github"]);
  const coding = getLinks(["leetcode", "codeforces", "codechef"]);
  return (
    <section aria-labelledby="contact-title" id="contact" className="over dark-room">
      <div className="shell grid items-center gap-x-20 gap-y-12 py-20 md:py-28 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 id="contact-title" className="display text-[2.75rem] md:text-6xl" data-rise>Hiring, or have something to build?</h2>
          <p className="mt-5 max-w-[32rem] text-lg text-muted">
            Finish this short letter. It opens in your own email, ready to send.
          </p>
          {email && (
            <div className="mt-9">
              <p className="text-muted">Or write to me directly</p>
              <p className="mt-1">
                <a href={`mailto:${email}`} className="break-words text-[clamp(1.375rem,2.2vw,1.75rem)] font-semibold tracking-tight underline-offset-[0.2em] hover:underline">
                  {email}
                </a>
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Copy text={email} label="Copy email" />
                {resume && <Button href={resume} external>Resume (PDF)</Button>}
                {people.map((l) => (
                  <Button key={l.key} href={l.href} external>
                    <LinkIcon k={l.key} width={18} height={18} />
                    {l.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <p className="mt-8 flex flex-wrap items-center gap-x-5 text-muted">
            <span>I practise on</span>
            {coding.map((l) => (
              <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center text-fg">
                {l.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        </div>
        {email && (
          <div data-lift>
            <Letter email={email} to="Sai" />
          </div>
        )}
      </div>
    </section>
  );
}
