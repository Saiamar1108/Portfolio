"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { answers, answerTo, opening, type Answer, type Source } from "@/lib/answers";

const CHIPS = ["built", "work", "coding", "contact"];

function Sources({ list }: { list: Source[] }) {
  return (
    <>
      {list.map((s, i) => {
        const inside = (
          <>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#86a8ff] text-sm font-semibold text-[#161618]" aria-hidden>{i + 1}</span>
            <span className="link">{s.label}</span>
          </>
        );
        const look = "inline-flex min-h-8 items-center gap-2 font-medium";
        return s.href.startsWith("/") && !s.href.endsWith(".pdf") ? (
          <Link key={s.label} href={s.href} className={look}>{inside}</Link>
        ) : (
          <a key={s.label} href={s.href} className={look}>{inside}</a>
        );
      })}
    </>
  );
}

/**
 * Ask about the owner. Answers are written in lib/answers.ts; the line under
 * the bar says so. The text is one block with the longest answer hidden
 * behind it, so a new answer never moves the name above.
 */
export function Ask({ ratings }: { ratings: Parameters<typeof answers>[0] }) {
  const list = useMemo(() => answers(ratings), [ratings]);
  const longest = useMemo(() => list.reduce((a, b) => (b.text.length > a.text.length ? b : a)), [list]);
  const three = list.find((a) => a.id === "built")!;
  const [shown, setShown] = useState<{ answer: Answer; turn: number }>({ answer: opening, turn: 0 });
  const [typed, setTyped] = useState("");
  const { answer, turn } = shown;
  const show = (next: Answer) => setShown((s) => ({ answer: next, turn: s.turn + 1 }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!typed.trim()) return;
    show(answerTo(typed, list));
    setTyped("");
  };

  const words = answer.text.split(" ");
  return (
    <div className="mt-3 lg:max-w-[45rem]">
      <div className="grid" data-hero>
        <div className="invisible [grid-area:1/1]" aria-hidden>
          <p className="leading-normal">&nbsp;</p>
          <p className="ask-text">{longest.text}</p>
          <p className="mt-3 flex flex-wrap gap-x-5">{three.sources.map((s) => <span key={s.label} className="min-h-8 pl-8">{s.label}</span>)}</p>
        </div>
        <div key={turn} className="[grid-area:1/1]" aria-live="polite">
          <p className="truncate leading-normal text-muted">{answer.question}</p>
          <p className="sr-only">{answer.text}</p>
          <p className="ask-text" aria-hidden>
            {words.map((w, i) => (
              <span key={i}>
                <span className={turn ? "ask-word" : ""} style={{ "--at": i } as React.CSSProperties}>{w}</span>{" "}
              </span>
            ))}
          </p>
          <p className={`mt-3 flex flex-wrap gap-x-5 ${turn ? "ask-word" : ""}`} style={{ "--at": words.length + 3 } as React.CSSProperties}>
            <Sources list={answer.sources} />
          </p>
        </div>
      </div>

      <div className="mt-5" data-hero>
        <form onSubmit={submit} className="flex max-w-[38rem] rounded-lg border border-line p-1 transition-colors duration-200 focus-within:border-fg">
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-label="Ask a question about me"
            placeholder="Ask me something"
            maxLength={120}
            enterKeyHint="send"
            autoComplete="off"
            className="h-11 min-w-0 grow bg-transparent px-3.5 text-lg outline-none placeholder:text-muted"
          />
          <button type="submit" className="h-11 shrink-0 rounded-md bg-fg px-5 font-medium text-ground transition-opacity duration-200 hover:opacity-85">Ask</button>
        </form>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Questions to try">
          {CHIPS.map((id) => {
            const a = list.find((x) => x.id === id)!;
            const on = answer.id === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => show(a)}
                  aria-pressed={on}
                  className={`min-h-9 rounded-lg border px-3 py-1 text-[0.9375rem] transition-colors duration-200 ${on ? "border-[#86a8ff] text-fg" : "border-line text-muted hover:border-fg hover:text-fg"}`}
                >
                  {a.question}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
