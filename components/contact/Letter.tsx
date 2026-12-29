"use client";

import { useRef, useState } from "react";
import { Copy } from "./Copy";

/** What the letter can be about; `lead` starts its second line. */
const topics = [
  { chip: "A job or internship", about: "a job or internship", subject: "A job or internship", lead: "The work would be", hint: "the role, the team and where it is" },
  { chip: "A website", about: "a website", subject: "A website", lead: "It's for", hint: "your shop, school or business" },
  { chip: "A web app", about: "a web app", subject: "A web app", lead: "It should take care of", hint: "the job that eats your day" },
  { chip: "Something else", about: "something else", subject: "Hello", lead: "I wanted to say", hint: "anything you like" },
];

/**
 * A letter the visitor finishes. Nothing is sent or stored by this site: it
 * opens in their own email, already written, and they send it themselves.
 */
export function Letter({ email, to }: { email: string; to: string }) {
  const [topic, setTopic] = useState(0);
  const [name, setName] = useState("");
  const [more, setMore] = useState("");
  const [away, setAway] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  const t = topics[topic];

  const who = name.trim();
  const text = more.trim();
  const body = [
    `Hi ${to},`,
    `${who ? `I'm ${who}. ` : ""}I'd like to talk about ${t.about}.`,
    text && `${t.lead} ${text}${/[.!?]$/.test(text) ? "" : "."}`,
    who,
  ]
    .filter(Boolean)
    .join("\n\n");
  const subject = who ? `${t.subject}, from ${who}` : t.subject;
  const q = (s: string) => encodeURIComponent(s.replace(/\n/g, "\r\n"));
  const mailto = `mailto:${email}?subject=${q(subject)}&body=${q(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${q(subject)}&body=${q(body)}`;

  const leave = () => {
    setAway(true);
    setTimeout(() => back.current?.focus({ preventScroll: true }), 500);
  };
  const blank = "border-b-2 border-line bg-transparent text-accent outline-none transition-colors duration-200 placeholder:text-muted/80 hover:border-muted focus:border-accent";

  return (
    <div className="letter relative grid overflow-hidden rounded-2xl">
      <div inert={away} className={`letter-paper col-start-1 row-start-1 p-5 sm:p-9 ${away ? "translate-y-[45%] scale-[0.55] opacity-0" : ""}`}>
        <fieldset>
          <legend className="font-medium text-muted">What is it about?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {topics.map((o, i) => (
              <label
                key={o.chip}
                className={`flex min-h-11 cursor-pointer items-center rounded-lg border px-4 font-medium transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${i === topic ? "border-accent bg-accent text-on-accent has-focus-visible:outline-accent" : "border-line hover:border-fg"}`}
              >
                <input type="radio" name="topic" checked={i === topic} onChange={() => setTopic(i)} className="sr-only" />
                {o.chip}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-8 text-[clamp(1.375rem,2.1vw,1.75rem)] font-medium leading-[1.55] tracking-[-0.015em]">
          <p>Hi {to},</p>
          <p className="mt-3">
            I&apos;m{" "}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="your name"
              aria-label="Your name"
              autoComplete="name"
              maxLength={60}
              className={`w-[9.5rem] max-w-full [field-sizing:content] supports-[field-sizing:content]:w-auto ${name ? "min-w-6" : "min-w-[7.5rem]"} ${blank}`}
            />
            . I&apos;d like to talk about <span key={t.about} className="letter-swap inline-block text-accent">{t.about}</span>.
          </p>
          <label className="mt-3 block">
            <span key={t.lead} className="letter-swap block">{t.lead}</span>
            <textarea
              value={more}
              onChange={(e) => setMore(e.target.value)}
              placeholder={t.hint}
              rows={2}
              maxLength={900}
              className={`max-h-64 w-full resize-none [field-sizing:content] ${blank}`}
            />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href={mailto} onClick={leave} className="inline-flex h-12 items-center rounded-lg bg-accent px-6 font-medium text-on-accent transition-opacity duration-200 hover:opacity-85">
            Open in my email
          </a>
          <a href={gmail} target="_blank" rel="noopener noreferrer" onClick={leave} className="inline-flex h-12 items-center rounded-lg border border-line px-5 font-medium transition-colors duration-200 hover:border-fg">
            Open in Gmail<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <p className="mt-4 text-[0.9375rem] text-muted">You can still change it before you send it.</p>
      </div>

      <div inert={!away} className={`letter-sent col-start-1 row-start-1 grid place-content-center justify-items-center p-6 text-center ${away ? "" : "translate-y-10 opacity-0"}`}>
        <svg viewBox="0 0 160 110" width="160" height="110" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
          <rect x="4" y="8" width="152" height="98" rx="8" fill="var(--panel)" />
          <path d="m6 100 54-44M154 100l-54-44" />
          <path className="letter-flap" d="M6 13 80 68l74-55" fill="var(--panel)" />
        </svg>
        <p className="mt-6 text-2xl font-semibold tracking-tight">Your letter should be open in your email</p>
        <p className="mt-2 max-w-[26rem] text-muted">Press send there. If nothing opened, copy the letter and email it to {email}.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Copy text={body} label="Copy the letter" />
          <button ref={back} type="button" onClick={() => setAway(false)} className="h-12 rounded-lg border border-line px-5 font-medium transition-colors duration-200 hover:border-fg">
            Back to the letter
          </button>
        </div>
      </div>
    </div>
  );
}
