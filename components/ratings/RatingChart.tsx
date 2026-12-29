"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Ratings } from "@/lib/ratings";

const day = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `${d} ${month} ${y}`;
};

/**
 * One site's rating, contest by contest. Contests are evenly spaced, and
 * each site keeps its own scale because their ratings are not comparable.
 * The line is SVG; dots and labels are HTML so they never stretch.
 * Motion.tsx plays the climb once through the data-climb attributes.
 */
export function RatingChart({ site, href, data }: { site: string; href: string; data: Ratings }) {
  const [active, setActive] = useState<number | null>(null);
  const { contests, levels } = data;
  const last = contests.length - 1;
  const ratings = contests.map((c) => c.rating);
  const current = ratings[last];
  const best = Math.max(...ratings);
  const low = Math.min(...ratings);
  const next = levels.find((l) => l.at > current);

  // the scale runs from just under the lowest rating to just over the goal
  const top = Math.max(best, next?.at ?? 0);
  const pad = (top - low) * 0.1 || 50;
  const y = (r: number) => ((top + pad - r) / (top - low + 2 * pad)) * 100;
  const x = (i: number) => (last ? (i / last) * 100 : 100);
  const lines = levels.filter((l) => l.at > low && l.at <= top);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = Math.round(((e.clientX - box.left) / box.width) * last);
    setActive(Math.max(0, Math.min(last, at)));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) {
      e.preventDefault();
      setActive((a) => Math.max(0, Math.min(last, (a ?? last) + step)));
    }
    if (e.key === "Escape") setActive(null);
  };

  const shown = active === null ? null : contests[active];
  const change = active ? ratings[active] - ratings[active - 1] : null;

  return (
    <article
      className="flex flex-col rounded-xl border border-line p-6 sm:p-9"
      data-climb-chart={JSON.stringify(contests.map((c, i) => [x(i), y(c.rating), c.rating]))}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h3 className="text-xl font-semibold">
            <a href={href} target="_blank" rel="noopener noreferrer" className="link">
              {site}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </h3>
          <p className="display mt-2 text-6xl tabular-nums md:text-7xl">
            <span aria-hidden data-climb-number>{current}</span>
            <span className="sr-only">Rating {current}</span>
          </p>
        </div>
        <p className="text-muted sm:text-right">
          {current === best ? "Highest so far" : `Highest: ${best}`}
          {next && (
            <span className="block font-medium text-fg">
              {next.at - current} points to {next.name}
            </span>
          )}
        </p>
      </div>

      <div
        role="group"
        tabIndex={0}
        aria-label={`${site} rating over ${contests.length} contests, from ${ratings[0]} to ${current}. Use the left and right arrow keys to read each contest.`}
        className="relative mx-2 mt-8 h-56 cursor-crosshair touch-pan-y sm:h-64"
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
      >
        {lines.map((l) => (
          <div
            key={l.at}
            className={`absolute -inset-x-2 border-t ${l === next ? "border-dashed border-muted" : "border-line"}`}
            style={{ top: `${y(l.at)}%` }}
          >
            <span className="absolute bottom-1 left-0 text-sm text-muted">{l.name} at {l.at}</span>
          </div>
        ))}

        <div className="absolute inset-0" data-climb-line>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <polyline
              points={contests.map((c, i) => `${x(i)},${y(c.rating)}`).join(" ")}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {contests.map((c, i) => (
            <span
              key={c.name}
              className={`absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent transition-transform duration-200 ${
                i === active ? "scale-150 bg-accent" : "bg-ground"
              }`}
              style={{ left: `${x(i)}%`, top: `${y(c.rating)}%` }}
            />
          ))}
          <span
            className="absolute mt-2.5 text-sm font-medium tabular-nums"
            style={{ left: 0, top: `${y(ratings[0])}%` }}
          >
            {ratings[0]}
          </span>
        </div>

        <span
          className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-[6px] ring-accent/20"
          style={{ left: `${x(last)}%`, top: `${y(current)}%` }}
          data-climb-lead
        />

        {active !== null && (
          <span className="pointer-events-none absolute inset-y-0 w-px bg-muted/40" style={{ left: `${x(active)}%` }} />
        )}
      </div>

      {/* fixed place for the details, so nothing covers the line */}
      <p className="mt-5 min-h-[4.5rem] border-t border-line pt-4 leading-snug" aria-live="polite">
        {shown ? (
          <>
            <span className="font-semibold">{shown.name}</span>
            <span className="block tabular-nums text-muted">
              {day(shown.date)}: rating {shown.rating}
              {change !== null && ` (${change >= 0 ? "+" : "−"}${Math.abs(change)})`}, rank {shown.rank.toLocaleString("en-IN")}
            </span>
          </>
        ) : (
          <>
            <span className="font-semibold">{contests.length} rated contests</span>
            <span className="block text-muted">
              {data.live ? `Live from ${site}, checked ${data.checked}` : `Saved copy from ${data.checked}`}
            </span>
          </>
        )}
      </p>
    </article>
  );
}
