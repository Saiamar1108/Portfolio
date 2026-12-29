"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ClientSite } from "@/lib/experience";

/**
 * One small working picture per job. The employers' ones use invented examples
 * and say so: nothing in them comes from a real product. The freelance one
 * shows the client sites themselves, which are public. They play once when seen and can then be used by hand.
 */

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True once enough of the element has been on screen. */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        watch.disconnect();
      },
      { threshold: 0.45 },
    );
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  return [ref, seen] as const;
}

/** Counts 0, 1, 2 ... `last`, one every `ms`, each time `run` changes. */
function useSteps(run: number, last: number, ms: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!run) return;
    const quick = still();
    const timers = quick
      ? [setTimeout(() => setStep(last), 0)]
      : Array.from({ length: last + 1 }, (_, i) => setTimeout(() => setStep(i), i * ms));
    return () => timers.forEach(clearTimeout);
  }, [run, last, ms]);
  return step;
}

function Tick({ className = "" }: { className?: string }) {
  return (
    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="m2 7.5 3.5 3.5L12 3.5" />
    </svg>
  );
}

function Frame({ caption, children, innerRef }: { caption: string; children: ReactNode; innerRef: React.Ref<HTMLDivElement> }) {
  return (
    <figure ref={innerRef} className="rounded-2xl bg-panel p-4 sm:p-7">
      {children}
      <figcaption className="mt-4 text-[0.9375rem] text-muted">{caption}</figcaption>
    </figure>
  );
}

// ---------- Mage Data: a test run ----------

const tests = ["The form opens", "An empty email is refused", "A real email is accepted", "The welcome page appears"];
/** Where the pointer is at each step, in percent of the page. */
const pointer = [
  [88, 90],
  [40, 30],
  [27, 84],
  [58, 56],
  [27, 84],
  [70, 62],
];

export function TestRun() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [again, setAgain] = useState(0);
  const step = useSteps(seen ? again + 1 : 0, 5, 1150);
  const passed = [step > 1, step > 2, step > 3, step > 4];
  const done = step === 5;

  return (
    <Frame innerRef={ref} caption="An example run on a sample page.">
      <div className="grid gap-4 sm:grid-cols-[1.15fr_1fr]">
        <div className="relative min-h-[17rem] overflow-hidden rounded-xl border border-line bg-ground p-5" aria-hidden>
          <div className={`transition-opacity duration-500 ${done ? "opacity-0" : "opacity-100"}`}>
            <p className="text-lg font-semibold">Create your account</p>
            <p className="mt-4 text-sm text-muted">Name</p>
            <p className="mt-1 h-9 rounded-md border border-line px-3 py-1.5">Asha</p>
            <p className="mt-3 text-sm text-muted">Email</p>
            <p className={`mt-1 h-9 rounded-md border px-3 py-1.5 transition-colors duration-300 ${step === 2 ? "border-[#c4163a]" : "border-line"}`}>
              <span className={`inline-block overflow-hidden whitespace-nowrap align-bottom ${step >= 3 ? "w-[9.5rem] transition-[width] duration-700 ease-[steps(16)]" : "w-0"}`}>asha@example.com</span>
              {step === 2 && <span className="text-[#c4163a]">Email is needed</span>}
            </p>
            <p className={`mt-4 w-fit rounded-md bg-accent px-4 py-2 font-medium text-on-accent transition-transform duration-150 ${step === 2 || step === 4 ? "scale-95" : ""}`}>Create</p>
          </div>
          <div className={`absolute inset-0 grid place-items-center text-center transition-[opacity,scale] duration-500 ${done ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}>
            <div>
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-on-accent"><Tick className="scale-150" /></span>
              <p className="mt-3 text-xl font-semibold">Welcome, Asha</p>
            </div>
          </div>
          <svg
            width="22"
            height="26"
            className="absolute left-0 top-0 transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] [transform-box:border-box]"
            style={{ left: `${pointer[step][0]}%`, top: `${pointer[step][1]}%`, transition: "left 0.7s cubic-bezier(0.65,0,0.35,1), top 0.7s cubic-bezier(0.65,0,0.35,1)" }}
          >
            <path d="M3 2v18l5-4.5 3.5 7.5 3.5-1.6-3.5-7.3L18 13Z" fill="var(--fg)" stroke="#fff" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="flex flex-col rounded-xl border border-line bg-ground p-5">
          <p className="flex items-baseline justify-between font-semibold">
            <span>Tests</span>
            <span className="tabular-nums text-muted">{passed.filter(Boolean).length} of 4 passed</span>
          </p>
          <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-panel">
            <span className="block h-full origin-left bg-accent transition-transform duration-700" style={{ transform: `scaleX(${passed.filter(Boolean).length / 4})` }} />
          </span>
          <ul className="mt-4 space-y-3">
            {tests.map((t, i) => {
              const running = step === i + 1 && !passed[i];
              return (
                <li key={t} className={`flex items-center gap-3 leading-snug transition-colors duration-300 ${passed[i] || running ? "" : "text-muted"}`}>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${passed[i] ? "border-accent bg-accent text-on-accent" : running ? "animate-spin border-line border-t-accent" : "border-line"}`}>
                    {passed[i] && <Tick />}
                  </span>
                  {t}
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={() => setAgain((n) => n + 1)} className="mt-6 h-10 w-fit rounded-lg border border-line px-4 font-medium transition-colors duration-200 hover:border-fg">
            Run again
          </button>
        </div>
      </div>
    </Frame>
  );
}

// ---------- Belvo: find the broken layer ----------

const layers = [
  { name: "Screen", found: "The button works. It isn't here." },
  { name: "API", found: "The request gets through. Keep looking." },
  { name: "Backend", found: "The code runs. Something below it fails." },
  { name: "Database", found: "Found it. The query looked in the wrong column." },
];

export function FindTheBug() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [checked, setChecked] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const fixed = checked.includes(3);
  // once it is fixed, the save travels down and its answer comes back up
  const trip = useSteps(fixed ? round + 1 : 0, 7, 260);
  const at = trip <= 3 ? trip : 6 - trip;
  const saved = fixed && trip === 7;

  const look = (i: number) => {
    setOpen(i);
    setChecked((c) => (c.includes(i) ? c : [...c, i]));
  };
  const reset = () => {
    setChecked([]);
    setOpen(null);
    setRound((r) => r + 1);
  };

  return (
    <Frame innerRef={ref} caption="An example bug, the kind I was given to track down.">
      <div className="rounded-xl border border-line bg-ground p-3 sm:p-5">
        <p className="flex min-h-12 sm:min-h-7 items-center justify-between gap-3 font-semibold" aria-live="polite">
          {saved ? <span className="flex items-center gap-2 text-accent"><Tick />Saved</span> : fixed ? "Trying it again" : "“Save” does nothing. Which layer is broken?"}
        </p>
        <ol className="relative mt-4 space-y-2.5">
          <span className="absolute bottom-6 left-[1.5625rem] top-6 sm:left-[1.8125rem] w-px bg-line" aria-hidden />
          {fixed && !saved && (
            <span
              className="absolute left-[1.5625rem] z-10 sm:left-[1.8125rem] size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-4 ring-accent/25 transition-[top] duration-300"
              style={{ top: `${12.5 + Math.max(0, at) * 25}%` }}
              aria-hidden
            />
          )}
          {layers.map((l, i) => {
            const clear = checked.includes(i);
            const bad = i === 3 && clear;
            return (
              <li key={l.name}>
                <button
                  type="button"
                  onClick={() => look(i)}
                  className={`grid h-[5.25rem] w-full grid-cols-[1.5rem_1fr] content-center items-center gap-x-3 rounded-lg border px-3 sm:h-14 sm:grid-cols-[1.5rem_4.75rem_1fr] sm:gap-x-4 sm:px-4 text-left transition-[border-color,background-color,translate] duration-300 hover:border-fg ${open === i ? "border-accent bg-accent/[0.06]" : "border-line bg-ground"} ${seen ? "translate-x-0" : "translate-x-6"}`}
                  style={{ transitionDelay: seen && !checked.length ? `${i * 70}ms` : undefined }}
                >
                  <span className={`relative grid size-6 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${clear ? "border-accent bg-accent text-on-accent" : "border-line bg-ground"}`}>
                    {clear && <Tick />}
                  </span>
                  <span className="font-semibold">{l.name}</span>
                  <span className={`text-[0.9375rem] leading-tight max-sm:col-start-2 transition-opacity duration-300 ${clear ? "opacity-100" : "opacity-0"} ${bad ? "font-medium" : "text-muted"}`}>{l.found}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={reset}
          disabled={!checked.length}
          className="mt-4 h-10 rounded-lg border border-line px-4 font-medium transition-[border-color,opacity] duration-200 enabled:hover:border-fg disabled:opacity-0"
        >
          Break it again
        </button>
      </div>
    </Frame>
  );
}

// ---------- Freelance: the client sites ----------

/** Travels down each real page in turn; visitors pick a site or open it. */
export function ClientSites({ sites }: { sites: ClientSite[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const site = sites[at];

  return (
    <Frame innerRef={ref} caption="Parts of the real pages, with some sections left out.">
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Client websites">
        {sites.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={i === at}
            onClick={() => setAt(i)}
            className={`min-h-11 rounded-lg border px-4 font-medium transition-colors duration-200 ${i === at ? "border-fg bg-fg text-ground" : "border-line bg-ground hover:border-fg"}`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border border-line bg-ground">
        <p className="flex h-11 items-center gap-3 border-b border-line px-4 text-[0.9375rem]">
          <span className="min-w-0 grow truncate text-muted">{new URL(site.url).host}</span>
          <button type="button" onClick={() => setPaused((v) => !v)} className="h-full shrink-0 text-muted transition-colors duration-200 hover:text-fg motion-reduce:hidden">
            {paused ? "Play" : "Pause"}
          </button>
          <a href={site.url} target="_blank" rel="noreferrer" className="shrink-0 font-medium text-accent underline-offset-4 hover:underline">
            Visit site<span className="sr-only">: {site.name} (opens in a new tab)</span>
          </a>
        </p>
        <div className="site-window relative aspect-[16/11] overflow-hidden">
          {sites.map((s, i) => (
            <div key={s.name} aria-hidden={i !== at} className={`absolute inset-0 transition-[translate] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${i === at ? "translate-x-0" : i < at ? "-translate-x-full" : "translate-x-full"}`}>
              <div className={seen && i === at ? "site-travel" : undefined} style={paused ? { animationPlayState: "paused" } : undefined}>
                <Image src={s.image} alt={s.alt} width={1440} height={s.height} sizes="(min-width: 1024px) 680px, 92vw" className="h-auto w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-lg leading-snug">{site.about}</p>
    </Frame>
  );
}

/** A rupee figure that counts up once it is seen. */
export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (still()) return;
    let frame = 0;
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        watch.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1400);
          el.textContent = `₹${Math.round((1 - (1 - t) ** 4) * to).toLocaleString("en-IN")}+`;
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.8 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return <span ref={ref}>₹{to.toLocaleString("en-IN")}+</span>;
}
