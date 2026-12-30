"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { runs } from "@/lib/kestrel";
import { createMap, type Passage } from "./map";

const kinds: Record<string, string> = {
  explanation: "An explanation is wanted",
  fact_lookup: "A single fact is wanted",
  multi_hop: "Two things are asked at once",
  general: "A general question",
};
const verdicts: Record<string, string> = {
  supported: "Supported",
  insufficient_evidence: "Not enough evidence",
};
const DONE = 4;

/**
 * Kestrel's search, opened up: every passage it can read is a point, and a
 * question finds its evidence among them. The answers are recorded runs
 * (lib/kestrel.ts). Without JS it shows the first run, finished.
 */
export function Passages() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const map = useRef<ReturnType<typeof createMap> | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [passages, setPassages] = useState<Map<string, Passage> | null>(null);
  const [failed, setFailed] = useState(false);
  const [asked, setAsked] = useState(0);
  const [stage, setStage] = useState(DONE); // how many agents have finished
  const [first, setFirst] = useState(false); // the first version of the search
  const [open, setOpen] = useState<string | null>(null);
  const [tip, setTip] = useState<{ title: string; x: number; y: number } | null>(null);

  const run = runs[asked];
  const best = first ? run.first : run.best;

  const choose = useCallback((id: string) => {
    setOpen(id);
    map.current?.choose(id);
  }, []);

  const ask = useCallback((i: number) => {
    timers.current.forEach(clearTimeout);
    setAsked(i);
    setFirst(false);
    setOpen(null);
    map.current?.ask(runs[i]);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setStage(DONE);
    setStage(0);
    timers.current = [700, 1900, 2700, 3500].map((ms, n) => setTimeout(() => setStage(n + 1), ms));
  }, []);

  useEffect(() => {
    let gone = false;
    const el = root.current!;
    // fetched when nearly on screen, asked when properly on it
    const near = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        try {
          const res = await fetch("/data/kestrel-passages.json");
          if (!res.ok) throw new Error(String(res.status));
          const list = ((await res.json()) as [string, string, string, number[]][]).map(([id, title, text, at]) => ({ id, title, text, at }));
          if (gone) return;
          setPassages(new Map(list.map((p) => [p.id, p])));
          map.current = createMap(canvas.current!, list, {
            still: matchMedia("(prefers-reduced-motion: reduce)").matches,
            onHover: (p, x, y) => setTip(p && { title: p.title, x, y }),
            onPick: choose,
          });
          seen.observe(canvas.current!);
        } catch {
          if (!gone) setFailed(true);
        }
      },
      { rootMargin: "60% 0px" },
    );
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        ask(0);
      },
      { threshold: 0.5 },
    );
    near.observe(el);
    const pending = timers;
    return () => {
      gone = true;
      near.disconnect();
      seen.disconnect();
      pending.current.forEach(clearTimeout);
      map.current?.destroy();
      map.current = null;
    };
  }, [ask, choose]);

  const search = (old: boolean) => {
    setFirst(old);
    setOpen(null);
    map.current?.choose(null);
    map.current?.keep(old ? run.first : run.best);
  };

  const shown = open ? passages?.get(open) : undefined;
  const agents = [
    { name: "Planner", did: kinds[run.kind] },
    { name: "Retriever", did: "25 nearest passages, then the best five" },
    { name: "Verifier", did: verdicts[run.verdict] },
  ];

  return (
    <div ref={root}>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[5fr_7fr]">
        <div className="min-w-0">
          <h3 className="display text-[2.75rem] md:text-6xl">Watch it find the evidence</h3>
          <p className="mt-4 max-w-[34rem] text-lg text-muted">
            Every dot is one of the 154 passages Kestrel can read, with similar ones close together. A question lands among the ones it needs.
          </p>
          <ul className="mt-7 space-y-1" aria-label="Questions to ask">
            {runs.map((r, i) => (
              <li key={r.question}>
                <button
                  type="button"
                  onClick={() => ask(i)}
                  aria-pressed={i === asked}
                  className={`w-full rounded-lg border px-4 py-2.5 text-left leading-snug transition-colors duration-200 ${i === asked ? "border-[#86a8ff] text-fg" : "border-transparent text-muted hover:border-line hover:text-fg"}`}
                >
                  {r.question}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {!failed && (
          <div className="relative h-[24rem] min-w-0 sm:h-[30rem] lg:h-auto lg:min-h-[30rem]">
            <canvas ref={canvas} className="absolute inset-0 size-full cursor-grab touch-pan-y select-none [mask:linear-gradient(transparent,#000_8%,#000_88%,transparent)]" aria-hidden />
            {tip && (
              <span
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+1rem)] whitespace-nowrap rounded-md bg-fg px-2.5 py-1 text-[0.9375rem] font-medium text-ground max-sm:hidden"
                style={{ left: `clamp(9rem, ${tip.x}px, calc(100% - 9rem))`, top: tip.y }}
              >
                {tip.title}
              </span>
            )}
            <p className="pointer-events-none absolute bottom-0 right-0 text-[0.9375rem] text-muted">Drag to turn it. Press a dot to read it.</p>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-x-16 gap-y-10 border-t border-line pt-8 lg:grid-cols-[5fr_7fr]">
        <div className="min-w-0">
          <dl className="space-y-1.5">
            {agents.map((a, i) => (
              <div key={a.name} className="grid grid-cols-[7rem_1fr] gap-3">
                <dt className={`font-semibold transition-opacity duration-300 ${stage >= i ? "" : "opacity-35"}`}>{a.name}</dt>
                <dd className={`text-muted transition-opacity duration-500 ${stage > i ? "" : "opacity-0"}`}>{a.did}</dd>
              </div>
            ))}
          </dl>
          <div className={`mt-5 min-h-[12rem] transition-opacity duration-500 ${stage >= DONE ? "" : "opacity-0"}`} aria-live="polite">
            {stage >= DONE && (
              <>
                <p className="text-2xl font-medium leading-snug">{run.answer}</p>
                {run.cites.length > 0 && passages && (
                  <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="text-muted">From</span>
                    {run.cites.map((id) => (
                      <button key={id} type="button" className="link text-left text-[#86a8ff]" onClick={() => choose(id)}>
                        {passages.get(id)?.title}
                      </button>
                    ))}
                  </p>
                )}
                {run.note && <p className="mt-4 max-w-[34rem] text-muted">{run.note}</p>}
              </>
            )}
          </div>
        </div>

        {passages && (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <p className="text-lg font-semibold">The five it kept</p>
              <div className="flex rounded-lg border border-line p-1" role="group" aria-label="Which search to show">
                {[true, false].map((old) => (
                  <button
                    key={String(old)}
                    type="button"
                    onClick={() => search(old)}
                    aria-pressed={first === old}
                    className={`rounded-md px-3 py-1 text-[0.9375rem] font-medium transition-colors duration-200 ${first === old ? "bg-fg text-ground" : "text-muted hover:text-fg"}`}
                  >
                    {old ? "First version" : "After the fix"}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <ol className={`transition-opacity duration-500 ${stage >= 2 ? "" : "opacity-0"}`}>
                {best.map((id, n) => {
                  const other = first ? run.best : run.first;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => choose(id)}
                        aria-pressed={open === id}
                        className={`flex w-full gap-3 rounded-lg px-2 py-2 text-left leading-snug transition-colors duration-200 ${open === id ? "bg-white/10" : "hover:bg-white/5"}`}
                      >
                        <span className={`grid size-6 shrink-0 place-items-center rounded-full text-sm font-semibold text-[#161618] ${open === id ? "bg-fg" : "bg-[#86a8ff]"}`}>{n + 1}</span>
                        <span>
                          {passages.get(id)?.title}
                          {!other.includes(id) && <span className="block text-[0.9375rem] text-muted">{first ? "Dropped by the fix" : "Found by the fix"}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="min-h-[15rem] rounded-lg bg-white/5 p-4" aria-live="polite">
                {shown ? (
                  <>
                    <p className="font-semibold leading-snug">{shown.title}</p>
                    <p className="mt-2 max-h-[13rem] overflow-y-auto overscroll-contain text-[0.9375rem] leading-normal text-muted" tabIndex={0} data-lenis-prevent>
                      {shown.text.replace(/#+\s*/g, "")}
                    </p>
                  </>
                ) : (
                  <p className="text-muted">Choose a passage to read what Kestrel read.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <p className="mt-8 text-[0.9375rem] text-muted">These are recorded answers from the real app, not live ones. Kestrel is the product its documents describe.</p>
    </div>
  );
}
