"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { billFrom, customers, products, rupees, totalOf, understand, wordsOf, type Bill } from "@/lib/voice-bill";
import type { ShopScene } from "./scene";
import { useSpeech } from "./useSpeech";

const FIRST = "Asha, do chawal, ek tel, six Maggi";
const LOW = 10;
const FULL = 50; // what ShopPilot orders up to, unless the shop says otherwise
const number = (n: number) => `FM-2026-0${256 + n}`;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Phase = "order" | "ordered" | "made" | "paid" | "later" | "sent" | "full";
type Debt = { who: string; owes: number; days: number };
type Aside = "net" | "again" | "book" | null;

const steps: { name: string; phases: Phase[] }[] = [
  { name: "Order", phases: ["order", "ordered"] },
  { name: "Bill", phases: ["made"] },
  { name: "Payment", phases: ["paid", "later"] },
  { name: "Copy", phases: ["sent"] },
  { name: "Shelf", phases: ["full"] },
];

/** What is happening, and how it was built. */
const story: Record<Phase | Exclude<Aside, null>, { title: string; how: string }> = {
  order: { title: "A customer walks in", how: "Type what they want, say it, or tap things on the shelf. English, Hindi or both." },
  ordered: {
    title: "Every word finds its shelf",
    how: "The sentence is cut wherever a number starts. Each piece is scored against the shop's own products, and only a clear match goes on the bill. If two fit, ShopPilot asks.",
  },
  made: {
    title: "The shelf is counted first",
    how: "Stock is taken before the bill is saved, in one step per product, so two counters can't sell the same packet. If saving fails, it all goes back. The payment code is drawn on the device, so it works without internet.",
  },
  paid: {
    title: "Paid, and off the list",
    how: "The amount comes off what this customer owes. “They will pay later” would have left it there, and ShopPilot would offer to remind them.",
  },
  later: {
    title: "Written down, not remembered",
    how: "The bill stays unpaid and joins what this customer owes, counted in days. A part payment comes off it, and one WhatsApp message covers everything instead of an awkward call.",
  },
  sent: {
    title: "The bill flies",
    how: "WhatsApp opens with the message already written, and the shopkeeper presses send. There is no paid messaging service in between. That fold is ShopPilot's logo.",
  },
  full: {
    title: "The shelf fills itself",
    how: "Low items are sorted by how many days they will last, from the last 14 days of sales. The order is grouped by supplier, and stock goes up when it arrives.",
  },
  net: { title: "The internet drops", how: "The bill was sent, but no answer came back. Did it work? Any shopkeeper would tap again." },
  again: {
    title: "Two taps, one bill",
    how: "Every bill carries its own request number. The second tap had the same one, so the server handed back the bill it had already made instead of making another.",
  },
  book: {
    title: "The notebook, retired",
    how: "Each unpaid bill adds to what that customer owes, and a part payment comes off it. One message then covers everything, instead of an awkward call.",
  },
};

const stepOf = (p: Phase) => steps.findIndex((s) => s.phases.includes(p));

/**
 * ShopPilot's case study, played in a small 3D shop. Orders go through the
 * same rules as the voice demo on the home page (lib/voice-bill.ts); the
 * shop (scene.ts) only shows what they decide.
 */
export function Shop() {
  const panel = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const shop = useRef<ShopScene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [said, setSaid] = useState<string[][]>([]);
  const [stock, setStock] = useState<Record<string, number>>({});
  const [bills, setBills] = useState(0);
  const [filled, setFilled] = useState(false);
  const [later, setLater] = useState(false);
  const [debts, setDebts] = useState<Debt[]>([{ who: "Sneha", owes: 3530, days: 9 }, { who: "Arjun", owes: 1879, days: 6 }, { who: "Lakshmi", owes: 718, days: 4 }]);
  const [aside, setAside] = useState<Aside>(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [talk, setTalk] = useState({ text: "", at: 0 });
  const touched = useRef(false);
  const live = useRef(true);

  const bill = useMemo(() => billFrom(said, stock), [said, stock]);
  const left = useMemo(() => {
    const now: Record<string, number> = {};
    for (const p of products) now[p.id] = stock[p.id] ?? p.stock;
    if (bill.made) for (const l of bill.lines) now[l.product.id] -= l.qty;
    return now;
  }, [stock, bill]);
  const low = products.filter((p) => left[p.id] <= LOW);
  const phase: Phase = bill.sent ? (filled ? "full" : "sent") : bill.paid ? "paid" : later ? "later" : bill.made ? "made" : bill.lines.length ? "ordered" : "order";

  const view = useCallback((b: Bill, n: number) => ({
    customer: b.customer,
    lines: b.lines.map((l) => ({ name: l.product.name, qty: l.qty, price: l.product.price })),
    total: totalOf(b),
    made: b.made,
    paid: b.paid,
    number: number(n),
  }), []);

  /** One more thing said, typed or tapped: work out what it changed, and show it. */
  const say = useCallback((text: string) => {
    const s = shop.current;
    const words = wordsOf(text);
    if (!s || !words.length) return;
    const before = billFrom(said, stock);
    const heard = understand(words);
    if (before.sent || heard.action === "clear") {
      // the next customer: what was sold stays sold
      const now: Record<string, number> = { ...stock };
      if (before.made) for (const l of before.lines) now[l.product.id] = (stock[l.product.id] ?? l.product.stock) - l.qty;
      if (filled) for (const p of products) if ((now[p.id] ?? p.stock) <= LOW) now[p.id] = FULL;
      if (!before.made) s.putBack();
      const n = bills + (before.made ? 1 : 0);
      s.welcome(n);
      s.print({ customer: null, lines: [], total: 0, made: false, paid: false, number: "" });
      s.look("all");
      setBills(n);
      setStock(now);
      setFilled(false);
      setLater(false);
      setAside(null);
      setNote("");
      const fresh = heard.action ? [] : [words];
      setSaid(fresh);
      if (!fresh.length) return;
      const b = billFrom(fresh, now);
      setTalk({ text, at: Date.now() });
      s.look("shelf");
      let wait = 1.1;
      for (const l of b.lines) {
        s.take(l.product.id, l.qty, wait);
        wait += l.qty * 0.13 + 0.25;
      }
      setTimeout(() => live.current && s.print(view(b, n)), 1500);
      if (b.lines.length) setTimeout(() => live.current && s.look("bill", 1.6), wait * 1000 + 600);
      setNote(b.note);
      return;
    }

    const next = [...said, words];
    const after = billFrom(next, stock);
    setSaid(next);
    setAside(null);
    s.openBook(false);
    setNote(after.note);
    if (heard.items.length || heard.customer) {
      setTalk({ text, at: Date.now() });
      if (heard.items.length) s.look(before.lines.length ? "bill" : "shelf", 1.2);
      let wait = 0.35;
      for (const l of after.lines) {
        const had = before.lines.find((x) => x.product === l.product)?.qty ?? 0;
        if (l.qty <= had) continue;
        s.take(l.product.id, l.qty - had, wait);
        wait += (l.qty - had) * 0.13 + 0.25;
      }
      s.print(view(after, bills));
      if (after.lines.length) setTimeout(() => live.current && s.look("bill", 1.6), wait * 1000 + 500);
    }
    if (after.made && !before.made) {
      s.print(view(after, bills));
      s.hop("keeper");
      after.lines.forEach((l, i) => s.count(l.product.id, (stock[l.product.id] ?? l.product.stock) - l.qty, 0.5 + i * 0.35));
      s.showCode(totalOf(after), after.paid);
      s.look("pay");
    }
    if (after.paid && !before.paid && later) {
      // it was on the list after all
      setLater(false);
      setDebts((d) => d.filter((x) => x.days > 0));
    }
    if (after.paid && !before.paid && before.made) {
      s.look("pay", 1);
      s.pay(totalOf(after));
      setTimeout(() => live.current && s.print(view(after, bills)), 500);
    }
    if (after.sent && !before.sent) {
      setBusy(true);
      s.look("fly", 1.6);
      s.send(view(after, bills), () => {
        if (!live.current) return;
        setBusy(false);
        setTalk({ text: `Your bill ${number(bills)} for ${rupees(totalOf(after))}${after.paid ? ". Thank you!" : ", to pay."}`, at: Date.now() });
      });
    }
  }, [said, stock, bills, filled, later, view]);

  // the scene calls these long after it was made, so it goes through refs
  const latest = useRef({ say, bill, busy });
  useEffect(() => {
    latest.current = { say, bill, busy };
  }, [say, bill, busy]);

  // ---------- the scene ----------

  useEffect(() => {
    live.current = true;
    const el = panel.current!;
    let clean = () => {};
    let gone = false;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      Promise.all([import("./scene"), document.fonts.ready])
        .then(([{ createShop }]) => {
          if (gone) return;
          const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
          const s = createShop(host.current!, overlay.current!, products, {
            pick: (id) => {
              touched.current = true;
              const { bill: b, busy: wait } = latest.current;
              if (wait || (b.made && !b.sent)) return;
              const word = products.find((p) => p.id === id)!.says[0];
              const who = b.customer && !b.sent ? "" : `${customers[Math.floor(Math.random() * customers.length)].split(" ")[0]}, `;
              latest.current.say(`${who}one ${word}`);
            },
            hover: () => {},
          }, still);
          shop.current = s;
          // the page is kept when someone leaves it, the shop is not: start both again
          touched.current = false;
          setSaid([]);
          setStock({});
          setBills(0);
          setFilled(false);
          setLater(false);
          setDebts((d) => d.filter((x) => x.days > 0));
          setAside(null);
          setBusy(false);
          setNote("");
          setTyped("");
          setTalk({ text: "", at: 0 });
          const box = host.current!;
          const fit = () => s.resize(box.clientWidth, box.clientHeight);
          fit();
          const size = new ResizeObserver(fit);
          size.observe(box);
          const seen = new IntersectionObserver(([x]) => s.run(x.isIntersecting));
          seen.observe(el);
          // the first customer, once somebody is looking
          const start = new IntersectionObserver(async ([x]) => {
            if (!x.isIntersecting) return;
            start.disconnect();
            s.look("all", 2);
            await pause(still ? 0 : 1300);
            for (let i = 1; i <= FIRST.length && !still; i++) {
              if (gone || touched.current) return;
              setTyped(FIRST.slice(0, i));
              await pause(42);
            }
            await pause(still ? 0 : 350);
            if (gone || touched.current) return;
            setTyped("");
            latest.current.say(FIRST);
          }, { threshold: 0.45 });
          start.observe(el);
          setReady(true);
          clean = () => {
            size.disconnect();
            seen.disconnect();
            start.disconnect();
            s.dispose();
            shop.current = null;
          };
        })
        .catch((error) => {
          console.warn("The 3D shop could not start.", error);
          if (!gone) setFailed(true);
        });
    }, { rootMargin: "70% 0px" });
    near.observe(el);
    return () => {
      gone = true;
      live.current = false;
      near.disconnect();
      clean();
    };
  }, []);

  // ---------- what the visitor can do ----------

  const speech = useSpeech(
    useCallback((t: string) => {
      touched.current = true;
      setTyped(t);
    }, []),
    useCallback((t: string) => {
      setTyped("");
      latest.current.say(t);
    }, []),
    setNote,
  );
  const submit = (e: FormEvent) => {
    e.preventDefault();
    touched.current = true;
    if (busy || !typed.trim()) return;
    say(typed);
    setTyped("");
  };

  const restock = () => {
    const s = shop.current!;
    s.look("shelf");
    s.restock(low.map((p) => ({ id: p.id, to: FULL })));
    setFilled(true);
    setAside(null);
  };
  /** The internet fails halfway through a bill, and the shopkeeper taps twice. */
  const cutNet = async () => {
    touched.current = true;
    const s = shop.current!;
    s.openBook(false);
    if (phase === "order") {
      say(FIRST);
      setBusy(true);
      await pause(3400);
    }
    setBusy(true);
    setAside("net");
    s.look("net");
    s.net(false);
    setTalk({ text: "", at: 0 });
    await pause(2600);
    if (!live.current) return;
    s.hop("keeper");
    await pause(1300);
    if (!live.current) return;
    s.net(true);
    if (!latest.current.bill.made) latest.current.say("Generate bill");
    else s.look("pay");
    setAside("again");
    setBusy(false);
  };
  const payLater = () => {
    touched.current = true;
    const who = bill.customer?.split(" ")[0] ?? "Walk-in";
    setDebts((d) => [{ who, owes: totalOf(bill), days: 0 }, ...d.filter((x) => x.days > 0)].slice(0, 4));
    setLater(true);
    setAside(null);
    shop.current!.openBook(true);
    shop.current!.look("book");
  };
  const openBook = () => {
    touched.current = true;
    const open = aside !== "book";
    shop.current!.openBook(open);
    shop.current!.look(open ? "book" : phase === "order" ? "all" : "bill");
    setAside(open ? "book" : null);
  };

  /** A command, or null to reorder what is low. */
  const press = (says: string | null) => {
    touched.current = true;
    if (says) say(says);
    else restock();
  };
  const main =
    phase === "ordered" ? { label: "Generate bill", says: "Generate bill" }
    : phase === "made" ? { label: "Mark paid", says: "Mark paid" }
    : phase === "paid" || phase === "later" ? { label: "Send bill", says: "Send bill" }
    : phase === "sent" && low.length ? { label: `Reorder ${low.length === 1 ? low[0].name : `${low.length} low items`}`, says: null }
    : phase === "sent" || phase === "full" ? { label: "Next customer", says: "Next customer" }
    : null;
  const side =
    phase === "ordered" ? { label: "Cut the internet", does: "net" }
    : phase === "made" ? { label: "They'll pay later", does: "later" }
    : phase === "later" ? { label: "They paid", does: "Mark paid" }
    : phase === "sent" && low.length ? { label: "Next customer", does: "Next customer" }
    : null;
  const now = story[aside ?? phase];
  const at = stepOf(phase);
  const heading = (
    <>
      <h2 className="display text-[2.5rem] md:text-6xl">What one bill sets off</h2>
      <p className="mt-3 max-w-[30rem] text-lg leading-snug text-muted">A small shop running on ShopPilot&apos;s own rules. Drag to look around.</p>
    </>
  );

  if (failed) {
    return (
      <div className="shell grid gap-x-16 gap-y-8 py-16 sm:grid-cols-2 md:py-24">
        <h2 className="display text-[2.75rem] sm:col-span-2 md:text-6xl">What one bill sets off</h2>
        {(["ordered", "made", "sent", "full", "again", "book"] as const).map((k) => (
          <div key={k}>
            <h3 className="text-xl font-semibold">{story[k].title}</h3>
            <p className="mt-2 text-lg text-muted">{story[k].how}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={panel} className="relative overflow-hidden lg:flex lg:h-[min(94svh,58rem)] lg:min-h-[45rem] lg:items-center">
      <div className="shell pt-12 lg:hidden">{heading}</div>
      <div className="shop-stage relative h-[25rem] sm:h-[34rem] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto">
      <div
        ref={host}
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "" : "opacity-0"}`}
        role="group"
        aria-label="ShopPilot drawn as a small shop. Use the left and right arrow keys to turn it."
        tabIndex={0}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key];
          if (by) shop.current?.turn(by);
        }}
      />
      <div ref={overlay} className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}>
        {talk.text && (
          <div key={talk.at} data-at="buyer" data-keep="1" className="absolute left-0 top-0">
            <p className="bubble absolute w-max max-w-[14rem] -translate-x-[18%] -translate-y-full rounded-2xl rounded-bl-none bg-white px-3.5 py-2 font-medium leading-snug text-[#18181b]">{talk.text}</p>
          </div>
        )}
        {(aside === "book" || (phase === "later" && !aside)) && (
          <div data-at="book" className="absolute left-0 top-0">
            <ul className="show-in absolute w-52 -translate-x-[22%] -translate-y-full rounded-xl bg-white px-4 py-2.5 text-[0.9375rem] leading-snug text-[#18181b]">
              {debts.map(({ who, owes, days }) => (
                <li key={`${who}${days}`} className={`flex justify-between gap-3 py-1 ${days ? "" : "font-semibold text-[#b8420f]"}`}>
                  <span><b className="font-semibold">{who}</b> <span className={days ? "text-[#6b6b73]" : ""}>{days ? `${days} days` : "today"}</span></span>
                  <span className="tabular-nums">{rupees(owes)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {([["net", "Cut the internet"], ["book", "Who owes"]] as const).map(([where, label]) => (
          <div key={where} data-at={where} data-whole="1" className={`absolute left-0 top-0 ${phase === "order" && !aside ? "" : "max-sm:hidden"} ${where === "book" && (aside === "book" || phase === "later") ? "hidden" : ""}`}>
            <button
              type="button"
              onClick={() => void (where === "net" ? cutNet() : openBook())}
              disabled={busy}
              className="spot pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#18181b] py-1.5 pl-2.5 pr-3 text-[0.9375rem] font-medium text-white transition-[background-color,opacity] duration-200 hover:bg-[#b8420f] disabled:opacity-0"
            >
              <svg width="12" height="12" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 1v10M1 6h10" /></svg>
              {label}
            </button>
          </div>
        ))}
      </div>

      </div>

      <div className="shell pointer-events-none relative z-20 pb-12 pt-4 lg:py-10">
        <div className="pointer-events-auto lg:w-[24rem]">
          <div className="mb-10 max-lg:hidden">{heading}</div>
          <ol className="flex gap-4 text-[0.9375rem] font-medium" aria-label="One bill, step by step">
            {steps.map((s, i) => (
              <li key={s.name} aria-current={i === at ? "step" : undefined} className={`border-t-2 pt-1.5 transition-colors duration-500 ${i <= at ? "border-[#ff7a3d]" : "border-line"} ${i === at ? "text-fg" : "text-muted"}`}>{s.name}</li>
            ))}
          </ol>
          <div className="mt-4 min-h-[11.5rem] sm:min-h-[9rem] lg:min-h-[13.5rem]" aria-live="polite">
            <div key={aside ?? phase} className="show-in">
              <p className="text-2xl font-semibold leading-tight">{now.title}</p>
              <p className="mt-2 leading-normal text-muted">{now.how}</p>
            </div>
          </div>
          <div className="flex min-h-12 flex-wrap items-center gap-2.5">
            {main && (
              <button key={main.label} type="button" onClick={() => press(main.says)} disabled={busy} className="h-12 rounded-lg bg-[#c9480f] px-5 font-medium text-white transition-[background-color,opacity] duration-200 hover:bg-[#b03d0b] disabled:opacity-40">
                {main.label}
              </button>
            )}
            {side && (
              <button key={side.label} type="button" onClick={() => void (side.does === "net" ? cutNet() : side.does === "later" ? payLater() : press(side.does))} disabled={busy} className="h-12 rounded-lg border border-line px-4 font-medium transition-[border-color,opacity] duration-200 hover:border-fg disabled:opacity-40">{side.label}</button>
            )}
          </div>
          <form onSubmit={submit} className="mt-3 flex rounded-lg border border-line bg-[#161618] p-1 transition-colors duration-200 focus-within:border-fg">
            <input
              value={typed}
              onFocus={() => (touched.current = true)}
              onChange={(e) => setTyped(e.target.value)}
              aria-label="Say or type an order"
              placeholder={speech.listening ? "Listening" : "Meera, teen doodh, two atta"}
              maxLength={120}
              autoComplete="off"
              enterKeyHint="send"
              className="h-10 min-w-0 grow bg-transparent px-3 outline-none placeholder:text-muted"
            />
            {speech.can && (
              <button type="button" onClick={() => ((touched.current = true), speech.toggle())} aria-pressed={speech.listening} aria-label={speech.listening ? "Stop listening" : "Speak an order"} className={`grid size-10 shrink-0 place-items-center rounded-md transition-colors duration-200 ${speech.listening ? "bg-[#c9480f] text-white" : "text-muted hover:text-fg"}`}>
                <svg width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <rect x="5" y="1" width="6" height="11" rx="3" />
                  <path d="M1.5 9.5a6.5 6.5 0 0 0 13 0M8 16v3" />
                </svg>
              </button>
            )}
            <button type="submit" disabled={busy} className="h-10 shrink-0 rounded-md bg-fg px-4 font-medium text-ground transition-opacity duration-200 hover:opacity-85 disabled:opacity-40">Order</button>
          </form>
          <p className="mt-2 min-h-6 text-[0.9375rem] text-muted" aria-live="polite">{note || "A sample shop. Nothing here is a real payment."}</p>
        </div>
      </div>
    </div>
  );
}
