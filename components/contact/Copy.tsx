"use client";

import { useEffect, useState } from "react";

/** Copies some text; says so for two seconds. */
export function Copy({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-12 min-w-[8.5rem] items-center justify-center rounded-lg border border-line px-5 font-medium transition duration-200 hover:border-fg"
    >
      <span aria-live="polite">{{ idle: label, copied: "Copied", failed: "Couldn't copy" }[state]}</span>
    </button>
  );
}
