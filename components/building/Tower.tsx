"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Controls, Heading, Stepper } from "./Panel";
import { desks, TicketSlip, useTicket } from "./TicketDesk";
import type { Bubble, Tower as Scene, TowerMode } from "./scene";

type Spot = { at: string; wall?: "x0" | "y0"; act: string; label: string; note: string };

/** From the ground up. `at` is floor, x, y, z in the room (scene.ts). */
const floors: { title: string; short: string; note: string; spots: Spot[] }[] = [
  {
    title: "The records", short: "Records", note: "Every change is kept, and the database checks who may see it.",
    spots: [
      { at: "0,60,50,62", act: "racks", label: "PostgreSQL", note: "Tickets, messages and history all live here, hosted on Supabase." },
      { at: "0,140,140,48", act: "lock", label: "Access rules", note: "The database itself decides who may open a ticket, so a mistake on a screen cannot leak one." },
    ],
  },
  {
    title: "Student", short: "Student", note: "Raises a complaint and always knows which floor it is on.",
    spots: [
      { at: "1,2,76,64", wall: "x0", act: "papers", label: "My tickets", note: "A student sees their own tickets and nobody else's." },
      { at: "1,110,138,58", act: "raise", label: "Raise one", note: "It gets a number straight away. A photo or document can go with it." },
    ],
  },
  {
    title: "Success Coach", short: "Coach", note: "Gets the ticket first. It goes to whoever has the fewest open.",
    spots: [
      { at: "2,93,2,64", wall: "y0", act: "cards", label: "Ticket board", note: "Only the tickets given to this coach, never a colleague's." },
      { at: "2,73,113,50", act: "talk", label: "Talk", note: "Coach and student write to each other on the ticket itself." },
    ],
  },
  {
    title: "HOD", short: "HOD", note: "Decides what a coach cannot, for the whole section.",
    spots: [
      { at: "3,64,2,58", wall: "y0", act: "books", label: "Section view", note: "Every ticket in the section, and how each coach is doing." },
      { at: "3,104,78,40", act: "decide", label: "Decide", note: "Resolve it, send it back to the coach, or send it up." },
    ],
  },
  {
    title: "Vice Chancellor", short: "VC", note: "The last floor. Sees every section.",
    spots: [
      { at: "4,74,2,64", wall: "y0", act: "bars", label: "All sections", note: "Which problems keep coming back, and where." },
      { at: "4,122,126,36", act: "final", label: "Final say", note: "Nothing can go higher than this table." },
    ],
  },
  {
    title: "Weekly check-up", short: "Weekly", note: "What came in this week, what was cleared and what has waited longest.",
    spots: [{ at: "5,96,94,56", act: "dial", label: "This week", note: "New, cleared and still waiting, for the Vice Chancellor to tick off." }],
  },
];

/** CONNECT as a building you can turn, open and send a complaint through. */
export function Tower({ onFail }: { onFail: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const [mode, setMode] = useState<TowerMode>("closed");
  const [settled, setSettled] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [spot, setSpot] = useState<{ i: number; run: number } | null>(null);
  const [bubbles, setBubbles] = useState<(Bubble & { run: number })[]>([]);
  const [said, setSaid] = useState("");
  const [number, setNumber] = useState("");
  const [tall, setTall] = useState(true);
  const [holding, setHolding] = useState<number | null>(null);
  const using = mode === "use";
  const inside = typeof mode === "number" ? floors[mode] : null;

  const go = useCallback((to: TowerMode) => {
    setMode(to);
    setSettled(false);
    setSpot(null);
    setBubbles([]);
    setSaid("");
    setHovered(null);
    scene.current?.setMode(to, () => setSettled(true));
  }, []);

  const ticket = useTicket({
    say: setSaid,
    onDesk: useCallback((d: number | null) => void (d !== null && scene.current?.send(d)), []),
    onTicket: setNumber,
  });

  // three.js is only fetched once this is mounted (Building.tsx)
  useEffect(() => {
    let gone = false;
    let clean = () => {};
    const el = panel.current!;
    import("./scene")
      .then(({ createTower }) => {
        if (gone) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const s = createTower(stage.current!, overlay.current!, { hover: setHovered, pick: go }, still);
        scene.current = s;
        const fit = () => {
          s.resize(el.clientWidth, el.clientHeight);
          setTall(el.clientWidth < 860 || el.clientWidth < el.clientHeight * 1.2);
        };
        fit();
        s.setMode("closed");
        s.run(true);
        const open = setTimeout(() => go("apart"), still ? 0 : 350);
        const watch = new IntersectionObserver(([e]) => s.run(e.isIntersecting));
        watch.observe(el);
        clean = () => {
          clearTimeout(open);
          watch.disconnect();
          s.dispose();
          scene.current = null;
        };
      })
      .catch((error) => {
        console.warn("The 3D building could not start, showing the drawing instead.", error);
        if (!gone) onFail();
      });
    return () => {
      gone = true;
      clean();
    };
  }, [go, onFail]);

  // a new size means a new fit for whatever is being shown
  const shown = useRef(mode);
  useEffect(() => {
    shown.current = mode;
  }, [mode]);
  useEffect(() => {
    const el = panel.current!;
    let last = `${el.clientWidth}x${el.clientHeight}`;
    const watch = new ResizeObserver(() => {
      const now = `${el.clientWidth}x${el.clientHeight}`;
      if (now === last || !scene.current) return;
      last = now;
      scene.current.resize(el.clientWidth, el.clientHeight);
      setTall(el.clientWidth < 860 || el.clientWidth < el.clientHeight * 1.2);
      scene.current.setMode(shown.current, () => setSettled(true));
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (typeof mode !== "number") return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && go("apart");
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [mode, go]);

  const press = (i: number) => {
    if (!inside) return;
    const run = (spot?.run ?? 0) + 1;
    setSpot({ i, run });
    setBubbles((scene.current?.act(inside.spots[i].act) ?? []).map((b) => ({ ...b, run })));
  };

  // the ticket can be carried by hand; the rules decide whether it may stay
  const carry = {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (!ticket.movable) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHolding(ticket.desk);
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (holding === null) return;
      const r = panel.current!.getBoundingClientRect();
      const over = scene.current!.drag(((e.clientY - r.top) / r.height) * panel.current!.clientHeight);
      if (over !== holding) setHolding(over);
    },
    onPointerUp: () => {
      if (holding === null) return;
      if (!ticket.drop(holding)) scene.current!.refuse(ticket.desk);
      setHolding(null);
    },
    onPointerCancel: () => {
      if (holding !== null) scene.current!.refuse(ticket.desk);
      setHolding(null);
    },
    onKeyDown: (e: KeyboardEvent) => {
      const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (!by) return;
      e.preventDefault();
      const to = ticket.desk + by;
      if (to >= 0 && to <= 3 && !ticket.drop(to)) scene.current!.refuse(ticket.desk);
    },
  };

  const title = inside ? inside.title : `CONNECT, ${using ? "in use" : "floor by floor"}`;
  const note = inside
    ? inside.note
    : using
      ? ticket.movable ? "Drag the ticket up the building, or use the slip." : "Send a complaint up the building."
      : "Drag to turn it. Choose a floor to go inside.";
  const story: string = holding !== null ? `Let go to leave it with the ${desks[holding]}.` : said;

  return (
    <div
      ref={panel}
      className="absolute inset-0"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        const by = { ArrowLeft: -0.4, ArrowRight: 0.4 }[e.key];
        if (by) scene.current?.turn(by);
      }}
      tabIndex={0}
      role="group"
      aria-label="CONNECT drawn as a building. Use the left and right arrow keys to turn it."
    >
      <div ref={stage} className="absolute inset-0 z-10" />
      <Heading title={title} note={using && tall && story ? story : note} narrow={Boolean(inside)} />

      <div ref={overlay} className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {mode === "apart" &&
          floors.map((f, i) => (
            <div key={f.title} data-at={`beside ${i}`} className="absolute left-0 top-0">
              <button
                type="button"
                onClick={() => go(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && scene.current?.hover(i)}
                onPointerLeave={() => scene.current?.hover(null)}
                onFocus={() => scene.current?.hover(i)}
                onBlur={() => scene.current?.hover(null)}
                className={`pointer-events-auto absolute text-left transition-[opacity,background-color] duration-300 ${settled ? "opacity-100" : "opacity-0"} ${hovered === i ? "bg-white text-[#0c2c8c]" : "text-[#eaf1ff] hover:bg-white/10"} ${tall ? "left-0.5 top-0 -translate-y-1/2 px-1.5 py-2" : "left-6 top-0 w-[19rem] -translate-y-1/2 px-3 py-2"}`}
              >
                <span className={`block font-semibold leading-tight ${tall ? "text-[0.9375rem]" : "text-[1.1875rem]"}`}>{tall ? f.short : f.title}</span>
                {!tall && <span className={`mt-0.5 block leading-snug ${hovered === i ? "text-[#0c2c8c]/80" : "text-[#b9cdfb]"}`}>{f.note}</span>}
              </button>
            </div>
          ))}

        {inside && settled &&
          inside.spots.map((s, i) => (
            <div key={s.act} data-at={s.at} data-wall={s.wall} className="absolute left-0 top-0">
              <button
                type="button"
                onClick={() => press(i)}
                aria-pressed={spot?.i === i}
                className="spot pointer-events-auto absolute flex -translate-x-1/2 -translate-y-full items-center gap-2 whitespace-nowrap border border-[#d5e3ff] bg-[#0a2578] py-1.5 pl-2 pr-3 font-semibold transition-colors duration-200 hover:bg-white hover:text-[#0c2c8c] aria-pressed:bg-white aria-pressed:text-[#0c2c8c]"
              >
                <svg width="14" height="14" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M7 1v12M1 7h12" /></svg>
                {s.label}
              </button>
            </div>
          ))}

        {bubbles.map((b) => (
          <div key={`${b.at}-${b.run}`} data-at={b.at} className="absolute left-0 top-0">
            <p className={`bubble absolute w-max max-w-[13rem] -translate-y-full rounded-xl bg-white px-3 py-1.5 text-[0.9375rem] font-medium leading-snug text-[#0c2c8c] ${b.side === "left" ? "-translate-x-[90%] rounded-br-none" : b.side === "right" ? "-translate-x-[10%] rounded-bl-none" : "-translate-x-1/2 rounded-bl-none"}`} style={{ animationDelay: `${b.after}s` }}>
              {b.text}
            </p>
          </div>
        ))}

        {using && ticket.ticket && (
          <div data-at="cabin" className="absolute left-0 top-0">
            <button
              type="button"
              {...carry}
              aria-label={`Ticket ${number}, on the ${desks[ticket.desk]} floor. Drag it, or use the up and down arrow keys.`}
              className={`pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 touch-none items-center gap-1.5 border-2 border-[#0c2c8c] bg-white pl-2.5 pr-2 font-semibold tabular-nums text-[#0c2c8c] outline outline-2 outline-white transition-[scale] duration-200 ${tall ? "h-9 text-base" : "h-11 text-[1.1875rem]"} ${ticket.movable ? "cursor-grab active:cursor-grabbing" : ""} ${holding !== null ? "scale-110" : ""}`}
            >
              {number}
              {ticket.movable && <svg width="12" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m2 7 4-5 4 5M2 13l4 5 4-5" /></svg>}
            </button>
          </div>
        )}
      </div>

      {inside && (
        <>
          <Stepper what="floor" onStep={(by) => go(((mode as number) + by + floors.length) % floors.length)} onClose={() => go("apart")} />
          <p key={spot?.run ?? 0} className="show-in absolute inset-x-7 bottom-[10.5rem] z-20 border-l border-[#d5e3ff]/60 pl-4 leading-snug md:inset-x-10 md:text-lg lg:left-auto lg:bottom-12 lg:right-10 lg:w-[21rem] lg:pl-6 lg:text-xl" aria-live="polite">
            {spot ? inside.spots[spot.i].note : "Press a + to see what happens here."}
          </p>
        </>
      )}

      <div
        inert={!using}
        className={`absolute z-20 transition-[opacity,translate] duration-500 ${using ? "opacity-100" : "pointer-events-none translate-y-6 opacity-0"} ${tall ? "bottom-[8.4rem] left-1/2 h-[312px] w-[340px] origin-bottom -translate-x-1/2 scale-[0.86] md:bottom-[11rem]" : "right-[7%] top-[calc(50%-11.5rem)] h-[336px] w-[367px]"}`}
      >
        <TicketSlip desk={ticket} live={using} />
      </div>
      {using && !tall && story && (
        <p key={story} className="show-in absolute bottom-12 right-10 z-20 w-[min(19rem,24%)] border-l border-[#d5e3ff]/60 pl-6 text-xl leading-snug" aria-live="polite">
          {story}
        </p>
      )}

      <Controls action={using ? "Look inside again" : "Send a complaint up"} onAction={() => go(using ? "apart" : "use")} />
    </div>
  );
}
