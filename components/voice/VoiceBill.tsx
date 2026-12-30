"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import { billFrom, rupees, totalOf, understand, wordsOf } from "@/lib/voice-bill";
import { Wave } from "./Wave";

/** One thing said, and how many of its words have been heard so far. */
type Said = { words: string[]; heard: number };
const full = (text: string): Said => ({ words: wordsOf(text), heard: wordsOf(text).length });

const EXAMPLE = ["Ramesh, do atta, ek namak, five Maggi", "Generate bill", "Mark paid", "Send bill"];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
const recogniser = () => {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/**
 * ShopPilot's main feature, working: a bill made by speaking. It plays an
 * example once, then listens to the visitor (or reads what they type).
 * The markup without JS is the finished example.
 */
export function VoiceBill() {
  const [said, setSaid] = useState<Said[]>(() => EXAMPLE.map(full));
  const [state, setState] = useState<"idle" | "playing" | "listening">("idle");
  const [typed, setTyped] = useState("");
  const [canListen, setCanListen] = useState(false);
  const [problem, setProblem] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const run = useRef(0); // a new number stops whatever is playing
  const mic = useRef<Recognition | null>(null);
  const landed = useRef(new Set<string>());

  const heard = said.map((s) => s.words.slice(0, s.heard));
  const bill = billFrom(heard);
  const total = totalOf(bill);

  const play = useCallback(async () => {
    const mine = ++run.current;
    const wait = async (ms: number) => {
      await new Promise((r) => setTimeout(r, ms));
      return run.current === mine;
    };
    mic.current?.abort();
    setProblem("");
    if (still()) return setSaid(EXAMPLE.map(full));
    setSaid([]);
    if (!(await wait(700))) return;
    for (const text of EXAMPLE) {
      const words = wordsOf(text);
      setState("playing");
      for (let n = 0; n <= words.length; n++) {
        setSaid((s) => [...s.filter((x) => x.heard === x.words.length && x.words.join(" ") !== text), { words, heard: n }]);
        if (!(await wait(n ? 270 : 200))) return;
      }
      setState("idle");
      if (!(await wait(1300))) return;
    }
  }, []);

  // plays once, when it is properly on screen
  useEffect(() => {
    const ready = setTimeout(() => {
      setCanListen(Boolean(recogniser()));
      if (!still()) setSaid([]);
    }, 0);
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        watch.disconnect();
        void play();
      },
      { threshold: 0.4 },
    );
    watch.observe(root.current!);
    return () => {
      clearTimeout(ready);
      watch.disconnect();
      run.current = -1;
      mic.current?.abort();
    };
  }, [play]);

  /** Add a sentence: a command or more items join the open bill, a finished one makes room. */
  const add = (text: string, before: Said[]) => {
    const next = full(text);
    if (!next.words.length) return before;
    const open = !billFrom(before.map((s) => s.words)).made;
    return understand(next.words).action || open ? [...before.slice(-5), next] : [next];
  };
  const say = (text: string) => {
    run.current++;
    setState("idle");
    setProblem("");
    setSaid((s) => add(text, s.filter((x) => x.heard === x.words.length)));
  };

  const listen = () => {
    if (state === "listening") return mic.current?.stop();
    const Recogniser = recogniser();
    if (!Recogniser) return;
    run.current++;
    setProblem("");
    const before = bill.sent ? [] : said.filter((x) => x.heard === x.words.length);
    const r = new Recogniser();
    mic.current = r;
    r.lang = "en-IN";
    r.interimResults = true;
    r.onresult = (e) => setSaid(add(Array.from(e.results, (x) => x[0].transcript).join(" "), before));
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      setProblem(e.error === "not-allowed" || e.error === "service-not-allowed" ? "The microphone is off for this page. You can type it instead." : "Nothing came through. Try again, or type it.");
    };
    r.onend = () => setState((s) => (s === "listening" ? "idle" : s));
    if (bill.sent) setSaid([]);
    setState("listening");
    try {
      r.start();
    } catch {
      setState("idle");
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!typed.trim()) return;
    say(typed);
    setTyped("");
  };

  // the words that meant something fly to their place on the bill
  const marks = heard.flatMap((words, u) => {
    const h = understand(words);
    return [
      ...(h.customer ? [{ key: "who", u, from: h.customer.at, to: h.customer.at }] : []),
      ...h.items.map((i) => ({ key: i.id, u, from: i.from, to: i.to })),
    ];
  });
  useLayoutEffect(() => {
    const el = root.current!;
    const now = new Set(marks.map((m) => m.key));
    landed.current.forEach((k) => now.has(k) || landed.current.delete(k));
    marks.forEach((m) => {
      if (landed.current.has(m.key)) return;
      landed.current.add(m.key);
      const word = el.querySelector(`[data-word="${m.u}-${m.from}"]`);
      const place = el.querySelector<HTMLElement>(`[data-place="${m.key}"]`);
      if (!word || !place || still() || state === "idle") return;
      const box = el.getBoundingClientRect();
      const a = word.getBoundingClientRect();
      const b = place.getBoundingClientRect();
      const flyer = document.createElement("span");
      flyer.className = "voice-flyer";
      flyer.textContent = heard[m.u].slice(m.from, m.to + 1).join(" ");
      flyer.style.fontSize = getComputedStyle(word).fontSize;
      el.append(flyer);
      const size = parseFloat(getComputedStyle(place).fontSize) / parseFloat(flyer.style.fontSize);
      const tl = gsap.timeline({ onComplete: () => flyer.remove() });
      tl.set(place, { opacity: 0 }, 0);
      tl.set(flyer, { x: a.left - box.left, y: a.top - box.top }, 0);
      // sideways and downwards ease differently, so the path is a curve
      tl.to(flyer, { x: b.left - box.left, scale: size, duration: 0.75, ease: "power2.inOut" }, 0.05);
      tl.to(flyer, { y: b.top - box.top, duration: 0.75, ease: "power3.in" }, 0.05);
      tl.to(flyer, { color: "#1d4fc4", duration: 0.25 }, 0.5);
      tl.to(flyer, { opacity: 0, duration: 0.15 }, 0.76);
      tl.to(place, { opacity: 1, duration: 0.2 }, 0.72);
    });
  });

  const next = !bill.made ? (bill.customer && bill.lines.length ? "Generate bill" : null) : !bill.paid ? "Mark paid" : !bill.sent ? "Send bill" : null;
  const low = bill.made ? bill.lines.find((l) => l.product.stock - l.qty <= 10) : undefined;

  return (
    <div ref={root} className="relative grid gap-x-16 gap-y-6 lg:grid-cols-[7fr_5fr] lg:grid-rows-[1fr_auto]">
      <div className="min-w-0 lg:self-end">
        <h3 className="display text-[2.75rem] md:text-6xl">Say it, and it&apos;s billed</h3>
        <p className="mt-4 max-w-[34rem] text-lg text-muted">
          Say the order in English, Hindi or both, like here: two atta, one salt, five Maggi. Then “generate bill”, “mark paid” and “send bill” do the rest.
        </p>

        <div className="mt-7 min-h-[11rem] space-y-1.5 text-[clamp(1.5rem,2.5vw,2.25rem)] font-medium leading-[1.25] tracking-[-0.02em] lg:mt-8 lg:min-h-[12.5rem]" aria-live="off">
          {said.length === 0 && <p className="text-muted">{state === "listening" ? "Listening. Say who bought what." : state === "idle" && problem ? "Say or type who bought what." : "\u00a0"}</p>}
          {said.map((s, u) => (
            <p key={u}>
              {s.words.map((w, i) => {
                const marked = marks.some((m) => m.u === u && i >= m.from && i <= m.to);
                return (
                  <span key={i} data-word={`${u}-${i}`} className={`transition-[color,opacity] duration-300 ${i >= s.heard ? "opacity-0" : ""} ${marked || understand(heard[u]).action ? "text-[#86a8ff]" : ""}`}>
                    {w}{" "}
                  </span>
                );
              })}
            </p>
          ))}
        </div>

        <Wave speaking={state !== "idle"} />
      </div>

      <div className="min-w-0 max-lg:order-last lg:row-start-2">
        <div className="flex flex-wrap items-center gap-3">
          {canListen && (
            <button type="button" onClick={listen} aria-pressed={state === "listening"} className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-fg px-5 font-medium text-ground transition-opacity duration-200 hover:opacity-85">
              <svg width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <rect x="5" y="1" width="6" height="11" rx="3" fill={state === "listening" ? "currentColor" : "none"} />
                <path d="M1.5 9.5a6.5 6.5 0 0 0 13 0M8 16v3" />
              </svg>
              {state === "listening" ? "Stop listening" : "Speak a bill"}
            </button>
          )}
          {next && state !== "listening" && state !== "playing" && (
            <button type="button" onClick={() => say(next)} className="h-12 rounded-lg border border-[#86a8ff] px-5 font-medium text-[#86a8ff] transition-colors duration-200 hover:bg-[#86a8ff]/10">
              “{next}”
            </button>
          )}
          <button type="button" onClick={() => void play()} className="h-12 rounded-lg border border-line px-5 font-medium transition-colors duration-200 hover:border-fg">
            Play the example
          </button>
        </div>

        <form onSubmit={submit} className="mt-3 flex max-w-[34rem] gap-2">
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-label="Type a bill instead of saying it"
            placeholder="Or type: Meera, two rice, ek doodh"
            maxLength={120}
            className="h-12 min-w-0 grow rounded-lg border border-line bg-transparent px-4 outline-none transition-colors duration-200 placeholder:text-muted focus:border-fg"
          />
          <button type="submit" className="h-12 shrink-0 rounded-lg border border-line px-5 font-medium transition-colors duration-200 hover:border-fg">Add</button>
        </form>
        <p className="mt-3 min-h-[2.9rem] max-w-[34rem] text-[0.9375rem] leading-normal text-muted" aria-live="polite">
          {problem || (state === "idle" && bill.note) || (canListen ? "Your browser does the listening, and this page saves nothing. " : "") + `Try Ramesh, Meera or Asha with atta, rice, cheeni, doodh, chai or eggs.`}
        </p>
      </div>

      <div className="voice-paper mx-auto w-full max-w-[28rem] lg:row-span-2 lg:row-start-1 lg:col-start-2 lg:self-center">
        <div className="rounded-2xl bg-ground p-5 tabular-nums text-fg sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <p className="text-xl font-semibold leading-tight">FreshMart Grocery<span className="block text-[0.9375rem] font-normal text-muted">A sample shop</span></p>
            <p className={`rounded-full px-3 py-1 text-[0.9375rem] font-semibold transition-colors duration-500 ${bill.made ? "bg-accent text-on-accent" : "bg-panel text-muted"}`}>{bill.paid ? "Paid" : bill.made ? "To pay" : "New bill"}</p>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-line py-3">
            <div>
              <dt className="text-[0.9375rem] text-muted">Customer</dt>
              <dd className="min-h-6 font-semibold">{bill.customer && <span data-place="who">{bill.customer}</span>}</dd>
            </div>
            <div>
              <dt className="text-[0.9375rem] text-muted">Bill</dt>
              <dd className="min-h-6 font-semibold">{bill.made && <span className="voice-in">FM-2026-0256</span>}</dd>
            </div>
          </dl>
          <ul className="min-h-[6rem] py-3 sm:min-h-[8.25rem]">
            {bill.lines.map((l) => (
              <li key={l.product.id} className="grid grid-cols-[1fr_3rem_4.5rem] py-1.5" data-place={l.product.id}>
                <span>{l.product.name}</span>
                <span className="text-right text-muted">× {l.qty}</span>
                <span className="text-right">{rupees(l.qty * l.product.price)}</span>
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between border-t border-line pt-4 text-xl font-semibold">
            <span>Total</span>
            <span className="text-3xl tracking-tight">{rupees(total)}</span>
          </p>
          <p className="mt-2 min-h-6 text-[0.9375rem] text-muted">
            {bill.made && <span className="voice-in inline-block">Stock updated{low ? `. ${low.product.name} is low: ${low.product.stock - low.qty} left` : ""}.</span>}
          </p>
        </div>
        <div className={`relative -mr-2 -mt-3 ml-8 rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-4 leading-snug text-[#111b21] transition-[opacity,translate] duration-700 ease-out-soft sm:-mr-5 sm:ml-14 ${bill.sent ? "" : "pointer-events-none -translate-y-8 opacity-0"}`} aria-hidden={!bill.sent}>
          <p className="font-semibold">FreshMart Grocery</p>
          <p>
            Hello {bill.customer?.split(" ")[0]}, here is your bill FM-2026-0256. {rupees(total)}, {bill.paid ? "paid" : "to pay"}. Thank you!
          </p>
          <p className="mt-1.5 text-sm text-[#4a5a55]">WhatsApp is open with this written, ready to send</p>
        </div>
      </div>
    </div>
  );
}
