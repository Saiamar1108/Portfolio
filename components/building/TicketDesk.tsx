"use client";

import { useState } from "react";

const complaints = ["Hostel Wi-Fi down", "Bus skips our stop", "Two classes overlap"];
export const desks = ["Student", "Success Coach", "HOD", "Vice Chancellor"];
type Status = "Open" | "In progress" | "Escalated" | "Resolved";
type Ticket = { n: number; status: Status; desk: number; log: string[] };
type Listeners = {
  say: (what: string) => void;
  onDesk: (desk: number | null) => void;
  onTicket: (number: string) => void;
};
const numberOf = (n: number) => String(42 + n).padStart(4, "0");

/**
 * One complaint and what may happen to it next. The rules are CONNECT's own:
 * coach, then HOD, then Vice Chancellor; the last two may send it back; whoever
 * has it may resolve it. `drop` is the same rules for a ticket dragged by hand.
 */
export function useTicket({ say, onDesk, onTicket }: Listeners) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [raised, setRaised] = useState(0);
  const status = ticket?.status;
  const desk = ticket?.desk ?? 0;
  const working = status === "In progress" || status === "Escalated";
  const next = desk === 1 ? "HOD" : "Vice Chancellor";

  const move = (to: Partial<Ticket> & { desk: number }, note: string, why: string) => {
    setTicket((t) => t && { ...t, ...to, log: [...t.log, note] });
    say(why);
    onDesk(to.desk);
  };
  const raise = () => {
    setTicket({ n: raised, status: "Open", desk: 0, log: ["Grievance submitted"] });
    setRaised(raised + 1);
    onTicket(numberOf(raised));
    say("It gets a number at once, and goes to the Success Coach with the fewest open tickets.");
    onDesk(0);
  };
  const pickUp = () => move({ status: "In progress", desk: 1 }, "Picked up by the coach", "The student sees every change, with who made it and when.");
  const sendUp = () =>
    move({ status: "Escalated", desk: desk + 1 }, `Escalated to ${next}`, "A coach can only send it to the HOD, and the HOD to the Vice Chancellor. Nobody skips a floor.");
  const sendBack = () =>
    desk === 3
      ? move({ status: "In progress", desk: 2 }, "Sent back to the section", "The Vice Chancellor can hand it back to the section to sort out.")
      : move({ status: "In progress", desk: 1 }, "Sent back to the coach", "An HOD can hand it back to the coach instead of deciding.");
  const resolve = () => {
    move({ status: "Resolved", desk }, `Resolved by the ${desks[desk]}`, "The answer goes back to the student. Who may do each step is checked by the database itself.");
    onDesk(0);
  };

  /** Let go of the ticket over a floor. False means the rules say no. */
  const drop = (floor: number): boolean => {
    if (!ticket || status === "Resolved" || floor === desk) return false;
    if (status === "Open") {
      if (floor === 1) return pickUp(), true;
      say("The Success Coach always gets it first. Nobody skips a floor.");
      return false;
    }
    if (floor === 0) return resolve(), true;
    if (floor === desk + 1) return sendUp(), true;
    if (floor === desk - 1) return sendBack(), true;
    say(floor > desk ? `It has to stop at the ${next} first. Nobody skips a floor.` : "It goes back one floor at a time. To resolve it, drop it on the Student floor.");
    return false;
  };

  const steps = [
    { label: "Raise a complaint", on: !ticket || status === "Resolved", act: raise },
    { label: "Coach picks it up", on: status === "Open", act: pickUp },
    { label: working && desk < 3 ? `Send up to the ${next}` : "Send it up", on: working && desk < 3, act: sendUp },
    { label: "Resolve it", on: working, act: resolve },
  ];
  return { ticket, desk, steps, drop, movable: Boolean(ticket) && status !== "Resolved" };
}

/** The slip a complaint is written on, with the steps that are allowed next. */
export function TicketSlip({ desk: { ticket, steps }, live }: { desk: ReturnType<typeof useTicket>; live: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col border border-[#d5e3ff] bg-[#0a2578] text-[15px] leading-snug text-[#eaf1ff]">
      <div className="border-b border-dashed border-[#d5e3ff]/70 px-4 pb-3 pt-3.5" aria-live="polite">
        <p className="flex items-center justify-between gap-2">
          <span className="text-[18px] font-semibold tabular-nums">{ticket ? `CON-2026-${numberOf(ticket.n)}` : "New complaint"}</span>
          {ticket && <span className="rounded-full bg-white px-2.5 py-0.5 text-[13px] font-semibold text-[#0c2c8c]">{ticket.status}</span>}
        </p>
        <p className="text-[#b9cdfb]">{ticket ? complaints[ticket.n % complaints.length] : "Raise one and watch it climb the building."}</p>
        <ul className="mt-2 h-[60px] text-[13.5px]">
          {(ticket?.log ?? []).slice(-3).map((l, i) => (
            <li key={`${l}-${i}`} className="flex h-5 items-center gap-2"><span className="size-1.5 rounded-full bg-white" />{l}</li>
          ))}
        </ul>
      </div>
      <div className="grid grow grid-rows-4">
        {steps.map((s) => (
          <button
            key={s.label}
            type="button"
            tabIndex={live ? 0 : -1}
            disabled={!s.on}
            onClick={s.act}
            className="flex items-center justify-between border-b border-[#d5e3ff]/35 px-4 text-left text-[16px] font-semibold transition-colors duration-200 last:border-b-0 enabled:bg-white enabled:text-[#0c2c8c] enabled:hover:bg-[#dbe6ff] disabled:font-medium disabled:text-[#b9cdfb]/70"
          >
            {s.label}
            {s.on && <svg width="16" height="12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M0 6h14M9 1l5 5-5 5" /></svg>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The slip on its own, for the flat drawing used where WebGL is missing. */
export function TicketDesk({ live, ...listeners }: { live: boolean } & Listeners) {
  return <TicketSlip desk={useTicket(listeners)} live={live} />;
}
