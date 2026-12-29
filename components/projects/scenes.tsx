/**
 * The scene pictures: small, simplified versions of the products' own work.
 * They are decorative (the steps beside them
 * tell the same story in text) and their markup is the finished state, so
 * they read correctly without JS.
 *
 *   data-at="n"      arrives at step n; data-from says how: "print" unrolls
 *                    from the top, "left"/"right" slide in, "fade" stays
 *                    put, else it rises
 *   data-swap="n"    starts at value 0 and moves on at step n, n+1, ...
 *   data-bar="x"     a stock bar that starts x times its final length
 *   data-travel      the ticket's marker; moves one desk at each step listed
 *   data-fill        the line behind that marker
 *
 * Names, prices and ticket numbers are sample data. The behaviour is
 * the product's own: see supabase/schema.sql in CONNECT. Kestrel's
 * question, passages, scores and answer are one recorded run.
 */

const AMBER = "#a15a00";

const desks = ["Student", "Success Coach", "HOD", "Vice Chancellor"];
// CONNECT's own status colours, darkened where needed to read as text
const history = [
  { status: "Open", color: "#2f4bd0", note: "Grievance submitted", by: "Student" },
  { status: "In progress", color: AMBER, note: "Picked up by the coach", by: "Success Coach" },
  { status: "Escalated", color: "#c4163a", note: "Escalated to HOD", by: "Success Coach" },
  { status: "Resolved", color: "#04734f", note: "Wi-Fi is working again", by: "HOD" },
];

export function TicketScene() {
  return (
    <div className="slip overflow-clip" aria-hidden>
      <div className="flex items-start justify-between gap-4 p-5 sm:px-7 sm:pt-6">
        <div>
          <p className="text-xl font-semibold leading-snug sm:text-2xl">Hostel Wi-Fi down</p>
          <p className="mt-0.5 tabular-nums text-muted">CON-2026-0042</p>
        </div>
        <span className="swap shrink-0 justify-items-end text-[0.9375rem] font-semibold" data-swap="1">
          {history.map((h) => (
            <span
              key={h.status}
              className="rounded-full px-3 py-1"
              style={{ color: h.color, background: `color-mix(in srgb, ${h.color} 11%, white)` }}
            >
              {h.status}
            </span>
          ))}
        </span>
      </div>

      {/* who has the ticket: four desks, each a quarter of the width */}
      <div className="relative border-y border-line bg-panel py-6">
        <span className="absolute left-[12.5%] right-[12.5%] top-[2.1875rem] h-0.5 bg-line" />
        <span className="absolute left-[12.5%] top-[2.1875rem] h-0.5 w-1/2 origin-left bg-accent" data-fill />
        <ol className="relative grid grid-cols-4">
          {desks.map((d, i) => (
            <li key={d} className="flex flex-col items-center gap-2 px-1 text-center text-sm font-medium leading-tight sm:text-base">
              <span className="relative grid size-6 place-items-center rounded-full border-2 border-line bg-ground">
                {i < 3 && (
                  <span
                    className="absolute -inset-0.5 rounded-full bg-accent"
                    {...(i > 0 && { "data-at": i, "data-from": "fade" })}
                  />
                )}
              </span>
              {d}
            </li>
          ))}
        </ol>
        {/* rests on the HOD, where the story ends */}
        <div className="absolute left-1/2 top-6 flex w-1/4 justify-center" data-travel="1,2">
          <span className="size-6 rounded-full bg-accent ring-[6px] ring-accent/20" />
        </div>
      </div>

      <ol className="px-5 py-5 sm:px-7 sm:py-6">
        {history.map((h, i) => (
          <li key={h.status} className="relative flex gap-4 pb-5 last:pb-0">
            {i < history.length - 1 && <span className="absolute bottom-0 left-[5px] top-3 w-px bg-line" />}
            <span className="relative mt-1.5 size-[11px] shrink-0 rounded-full bg-line">
              <span className="absolute inset-0 rounded-full" style={{ background: h.color }} data-at={i} data-from="fade" />
            </span>
            <div className="flex flex-1 flex-wrap justify-between gap-x-4 leading-snug" data-at={i} data-from="right">
              <p>
                <span className="font-semibold">{h.status}</span>
                <span className="block text-muted">{h.note}</span>
              </p>
              <p className="text-muted">{h.by}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const agents = ["Planner", "Retriever", "Verifier", "Synthesizer"];
const evidence = [
  { title: "Beacons: Alerting Specification", score: 1.22, cited: true },
  { title: "Beacons: Alerting Specification", score: 1.12 },
  { title: "Customer Onboarding Guide", score: 1.07 },
  { title: "Beacons: Alerting Specification", score: 1.06 },
  { title: "Beacons: Alerting Specification", score: 1.04 },
];

/** Kestrel: a question passes four agents and comes back with its source. */
export function EvidenceScene() {
  return (
    <div className="slip overflow-clip bg-ground" aria-hidden>
      <div className="p-5 sm:px-7 sm:pt-6">
        <p className="text-xl font-semibold leading-snug sm:text-2xl">How often are Beacons evaluated?</p>
        <p className="mt-0.5 text-muted">A Beacon is an alert in the product these documents describe</p>
      </div>

      {/* who is working on it: four agents, each a quarter of the width */}
      <div className="relative border-y border-line bg-panel py-5">
        <span className="absolute left-[12.5%] right-[12.5%] top-[1.9375rem] h-0.5 bg-line" />
        <span className="absolute left-[12.5%] right-[12.5%] top-[1.9375rem] h-0.5 origin-left bg-accent" data-fill />
        <ol className="relative grid grid-cols-4">
          {agents.map((a, i) => (
            <li key={a} className="flex flex-col items-center gap-2 px-1 text-center text-sm font-medium leading-tight sm:text-base">
              <span className="relative size-6 rounded-full border-2 border-line bg-ground">
                <span className="absolute -inset-0.5 rounded-full bg-accent" {...(i > 0 && { "data-at": i, "data-from": "fade" })} />
              </span>
              {a}
            </li>
          ))}
        </ol>
        {/* rests on the last agent, where the story ends */}
        <div className="absolute left-3/4 top-5 flex w-1/4 justify-center" data-travel="1,2,3">
          <span className="size-6 rounded-full bg-accent ring-[6px] ring-accent/20" />
        </div>
      </div>

      <div className="p-5 sm:px-7">
        <ol className="space-y-2">
          {evidence.map((e, i) => (
            <li key={i} className="flex items-center gap-3 leading-snug" {...(i < 2 ? { "data-at": 1, "data-from": "right" } : { "data-at": 1, "data-from": "fade" })}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-sm font-semibold ${e.cited ? "bg-accent text-on-accent" : "bg-panel text-muted"}`}>{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{e.title}</span>
              <span className="tabular-nums text-muted">{e.score.toFixed(2)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4" data-at="2" data-from="right">
          <span className="text-muted">Does the evidence back an answer?</span>
          <span className="font-semibold text-[#04734f]">Supported</span>
        </p>
        <div className="mt-4 rounded-lg bg-accent/[0.07] p-4" data-at="3">
          <p className="text-lg font-semibold leading-snug">Beacons are evaluated on a shared scheduler every five minutes.</p>
          <p className="mt-1 text-accent">Source 1: Beacons: Alerting Specification</p>
        </div>
      </div>
    </div>
  );
}
